const express = require('express');
const { query, pool, getSetting, safeParse, safeStringify } = require('../db');
const { generateRef, generateId } = require('../utils');
const { authRequired } = require('../middleware/auth');
const { notifyNewOrder } = require('../telegram');
const { checkStockAlerts } = require('../stock_alerts');
const { logMovement } = require('../stock_journal');
const carriers = require('../carriers');
const { rateLimit } = require('../middleware/ratelimit');
const { computeShipCost } = require('../shipping');
const rules = require('../shop_rules');
const { getCosts, report } = require('../report');
const { waitUntil } = require('@vercel/functions');

const router = express.Router();

const RESTORE = ['cancelled', 'returned'];
const isActive = (s) => !RESTORE.includes(String(s || 'new'));
const serKey = (l) => {
  const id = String((l && (l.k || l.id)) || '');
  if (!id) return '';
  return l && l.k ? id : id.slice(0, id.lastIndexOf('-'));
};
/* Une image de commande ne sert qu'à la notification Telegram : on ne garde
   qu'une URL (jamais de base64, qui gonflerait la table orders). */
function cleanOrderImg(v) {
  const s = String(v == null ? '' : v).trim();
  if (/^https?:\/\//i.test(s) || /^\/[^\s"'<>]*$/.test(s)) return s.slice(0, 600);
  return '';
}

/* Vérification Cloudflare Turnstile. Sans clé secrète configurée, la
   vérification est désactivée (dev/local). En cas de panne réseau côté
   Cloudflare on laisse passer la commande plutôt que de bloquer les ventes. */
async function verifyTurnstile(token, req) {
  const secret = process.env.TURNSTILE_SECRET_KEY || '';
  if (!secret) return true;
  if (!token) return false;
  try {
    const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ip = fwd || (req.socket && req.socket.remoteAddress) || '';
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', String(token));
    if (ip) form.set('remoteip', ip);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form, signal: ctrl.signal });
    clearTimeout(timer);
    const j = await r.json().catch(() => ({}));
    return !!(j && j.success);
  } catch (e) {
    console.error('[turnstile] verify failed:', e && e.message);
    return true;
  }
}

function aggLines(lines) {
  const need = new Map();
  for (const l of Array.isArray(lines) ? lines : []) {
    const k = serKey(l);
    if (!k) continue;
    const q = Math.max(1, Number(l.qty) || 1);
    need.set(k, (need.get(k) || 0) + q);
  }
  return need;
}

/* Titre d'un article d'après la base (même règle que itemTitle dans app.js), jamais celui du client. */
const BOOKS = ['manga', 'manhwa', 'novel'];
const LANGFR = { fr: 'Français', en: 'Anglais', ar: 'Arabe' };
function lineTitle(s, vol) {
  const name = String(s.name || ''), used = s.used ? ' (Occasion)' : '';
  if (!BOOKS.includes(s.type) || /tome/i.test(name)) return name + used;
  return name + (s.type === 'manga' && LANGFR[s.lang] ? ' ' + LANGFR[s.lang] : '') + (vol ? ' \u2014 ' + (s.label === 'book' ? 'Livre' : 'Tome') + ' ' + vol : '') + used;
}
const hexColor = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '');

function buildWaUrl({ ref, storeWhatsapp, name, phone, wilaya, addr, shipMethod, shipCost, subTotal, total, lines }) {
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0DA';
  const lineStr = lines.map((l) => `• ${l.title} ×${l.qty} = ${fmt(l.price * l.qty)}`).join('\n');
  const shipLabel = shipMethod === 'home' ? 'Livraison à domicile' : 'Point relais (stopdesk)';
  const msg = `Nouvelle commande — ${ref}\n\n${lineStr}\n\nProduits : ${fmt(subTotal)}\nLivraison : ${shipLabel} (${fmt(shipCost)})\nTotal : ${fmt(total)}\n\nNom : ${name}\nTéléphone : ${phone}\nWilaya : ${wilaya}${addr ? `\nAdresse : ${addr}` : ''}`;
  const waNum = String(storeWhatsapp || '213000000000').replace(/\D/g, '');
  return `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
}

router.get('/', authRequired, async (req, res) => {
  try {
    const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 200));
    const offset = Math.max(0, Number(req.query.offset) || 0);
    const result = await query(`SELECT id, ref, name, phone, wilaya, com, addr, ship_method, ship_cost, sub_total, total, status, notes, admin_note, promo_code, discount, wa_url, lines, carrier, tracking, tracking_status, label_url, created_at, updated_at FROM orders ORDER BY created_at DESC LIMIT $1 OFFSET $2`, [limit, offset]);
    res.json(result.rows.map((r) => ({ ...r, ship_cost: Number(r.ship_cost), sub_total: Number(r.sub_total), total: Number(r.total), lines: safeParse(r.lines, []) })));
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

router.get('/stats', authRequired, async (req, res) => {
  try {
    const total = (await query('SELECT COUNT(*) as c FROM orders')).rows[0].c || 0;
    const newc = (await query("SELECT COUNT(*) as c FROM orders WHERE status='new'")).rows[0].c || 0;
    const conf = (await query("SELECT COUNT(*) as c FROM orders WHERE status='confirmed'")).rows[0].c || 0;
    const ship = (await query("SELECT COUNT(*) as c FROM orders WHERE status='shipped'")).rows[0].c || 0;
    const deliv = (await query("SELECT COUNT(*) as c FROM orders WHERE status='delivered'")).rows[0].c || 0;
    const canc = (await query("SELECT COUNT(*) as c FROM orders WHERE status='cancelled'")).rows[0].c || 0;
    const ret = (await query("SELECT COUNT(*) as c FROM orders WHERE status='returned'")).rows[0].c || 0;
    const revRow = (await query("SELECT COALESCE(SUM(total),0) as s FROM orders WHERE status IN ('confirmed','shipped','delivered')")).rows[0];
    const todayRow = (await query("SELECT COALESCE(SUM(total),0) as s FROM orders WHERE (created_at AT TIME ZONE 'Africa/Algiers')::date = (NOW() AT TIME ZONE 'Africa/Algiers')::date AND status NOT IN ('cancelled','returned')")).rows[0];
    res.json({ total, new: newc, confirmed: conf, shipped: ship, delivered: deliv, cancelled: canc, returned: ret, revenue: Number(revRow.s)||0, today: Number(todayRow.s)||0 });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

/* Bénéfice et wilayas : ?m=AAAA-MM pour un seul mois. */
router.get('/report', authRequired, async (req, res) => {
  try {
    const m = String(req.query.m || '');
    res.json(await report(/^\d{4}-\d{2}$/.test(m) ? m : ''));
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

/* ---- Transporteurs (Yalidine / ZR Express / Anderson Delivery) ---- */
function orderForParcel(o) {
  const wil = String(o.wilaya || '');
  const m = wil.match(/^(\d{1,2})\s*-\s*(.+)$/);
  const lines = safeParse(o.lines, []);
  const parts = String(o.name || '').trim().split(/\s+/);
  const firstname = parts[0] || 'Client';
  return {
    ref: String(o.ref || o.id),
    name: String(o.name || ''),
    firstname,
    familyname: parts.slice(1).join(' ') || firstname,
    phone: String(o.phone || ''),
    wilCode: m ? Number(m[1]) : 0,
    wilName: m ? m[2].trim() : wil,
    com: String(o.com || ''),
    addr: String(o.addr || ''),
    stopdesk: String(o.ship_method) === 'stopdesk',
    total: Number(o.total) || 0,
    summary: lines.map((l) => l.title + ' ×' + l.qty).join(' | ').slice(0, 250)
  };
}
async function loadParcelOrder(id) {
  const r = await query('SELECT id, ref, name, phone, wilaya, com, addr, ship_method, total, lines, carrier, tracking, tracking_status, label_url FROM orders WHERE id=$1', [id]);
  return r.rows.length ? r.rows[0] : null;
}

// Public : liste des communes d'une wilaya pour le formulaire de commande ([] si indisponible).
router.get('/communes', async (req, res) => {
  const w = parseInt(req.query.w, 10);
  if (!(w >= 1 && w <= 69)) return res.status(400).json({ error: 'Wilaya invalide' });
  try {
    const list = await carriers.communeNames(w);
    if (list.length) res.set('Cache-Control', 'public, max-age=86400');
    res.json(list);
  } catch (e) {
    res.json([]);
  }
});

router.get('/carriers', authRequired, async (req, res) => {
  res.json(carriers.available());
});

router.post('/carriers/test', authRequired, async (req, res) => {
  try {
    const r = await carriers.testCarrier(String((req.body || {}).carrier || ''));
    res.json({ success: true, msg: r.msg });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get('/:id/tracking', authRequired, async (req, res) => {
  const o = await loadParcelOrder(String(req.params.id || ''));
  if (!o) return res.status(404).json({ error: 'Commande introuvable' });
  if (!o.carrier || !o.tracking) return res.status(404).json({ error: 'Aucun colis créé pour cette commande' });
  try {
    const t = await carriers.getTracking(o.carrier, o.tracking);
    await noteTracking(o, t.status);
    await query('UPDATE orders SET tracking_status=$1 WHERE id=$2', [t.status, o.id]);
    const cur = (await query('SELECT status FROM orders WHERE id=$1', [o.id])).rows[0];
    const next = advanceTo(cur && cur.status, t.status);
    if (next) await setStatus(o.id, next);
    res.json({ success: true, status: t.status, history: t.history || [], order_status: next || (cur && cur.status) || '' });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

router.post('/:id/label', authRequired, async (req, res) => {
  const o = await loadParcelOrder(String(req.params.id || ''));
  if (!o) return res.status(404).json({ error: 'Commande introuvable' });
  if (!o.carrier || !o.tracking) return res.status(404).json({ error: 'Aucun colis créé pour cette commande' });
  try {
    const url = await carriers.getLabel(o.carrier, o.tracking, o.label_url);
    if (!o.label_url) await query('UPDATE orders SET label_url=$1 WHERE id=$2', [url, o.id]);
    res.json({ success: true, url });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

router.post('/:id/parcel', authRequired, async (req, res) => {
  const body = req.body || {};
  const carrier = String(body.carrier || '');
  if (carrier !== 'yalidine' && carrier !== 'zr' && carrier !== 'anderson') return res.status(400).json({ error: 'Transporteur invalide' });
  const names = { yalidine: 'Yalidine', zr: 'ZR Express', anderson: 'Anderson Delivery' };
  const o = await loadParcelOrder(String(req.params.id || ''));
  if (!o) return res.status(404).json({ error: 'Commande introuvable' });
  if (o.tracking) return res.status(409).json({ error: 'Colis déjà créé', tracking: o.tracking });
  if (!carriers.available()[carrier]) {
    return res.status(400).json({ error: names[carrier] + ' non configuré — ajoute les clés API dans .env puis redéploie.' });
  }
  const op = orderForParcel(o);
  try {
    if (op.stopdesk && body.stopdeskId === undefined) {
      const stops = await carriers.listStops(carrier, op);
      if (stops.length > 1) return res.json({ needStops: true, stops });
      if (stops.length === 1) return createAndSave(res, carrier, op, { stopdeskId: stops[0].id, hubId: stops[0].id }, o.id);
      return res.status(422).json({ error: 'Aucun point relais trouvé pour cette wilaya/commune' });
    }
    return createAndSave(res, carrier, op, { stopdeskId: body.stopdeskId, hubId: body.stopdeskId }, o.id);
  } catch (e) {
    return res.status(502).json({ error: e.message });
  }
});

router.post('/:id/cancel-parcel', authRequired, async (req, res) => {
  const o = await loadParcelOrder(String(req.params.id || ''));
  if (!o) return res.status(404).json({ error: 'Commande introuvable' });
  if (!o.carrier || !o.tracking) return res.status(404).json({ error: 'Aucun colis créé pour cette commande' });
  try {
    await carriers.cancelParcel(o.carrier, o.tracking);
    await query("UPDATE orders SET carrier='', tracking='', tracking_status='', label_url='' WHERE id=$1", [o.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

async function createAndSave(res, carrier, op, opts, orderId) {
  /* Réservation : deux clics simultanés ne créent jamais deux colis. Elle expire
     seule après 2 min si la fonction s'arrête en route. */
  const lock = await query("UPDATE orders SET parcel_lock=NOW() WHERE id=$1 AND COALESCE(tracking,'')='' AND (parcel_lock IS NULL OR parcel_lock < NOW() - INTERVAL '2 minutes') RETURNING id", [orderId]);
  if (!lock.rows.length) return res.status(409).json({ error: 'Colis déjà créé ou en cours de création' });
  let p;
  try {
    p = await carriers.createParcel(carrier, op, opts);
  } catch (e) {
    /* Sans réponse, le colis existe peut-être : on garde la réservation et on prévient. */
    if (e.name === 'TimeoutError') return res.status(502).json({ error: 'Le transporteur n’a pas répondu. Vérifie sur son site que le colis n’existe pas avant de réessayer.' });
    await query('UPDATE orders SET parcel_lock=NULL WHERE id=$1', [orderId]).catch(() => {});
    return res.status(502).json({ error: e.message });
  }
  try {
    await query('UPDATE orders SET carrier=$1, tracking=$2, tracking_status=$3, label_url=$4, parcel_lock=NULL WHERE id=$5',
      [carrier, p.tracking, p.status || '', p.label || '', orderId]);
    await noteTracking({ id: orderId, ref: op.ref, name: op.name, carrier, tracking: p.tracking, tracking_status: '' }, p.status || 'Colis créé');
    res.json({ success: true, carrier, tracking: p.tracking, status: p.status || '', label: p.label || '' });
  } catch (e) {
    console.error('[colis]', op.ref, p.tracking, e.message);
    res.status(502).json({ error: 'Colis créé (' + p.tracking + ') mais non enregistré ici. Note ce numéro, ne le recrée pas.' });
  }
}

router.post('/', rateLimit({ windowMs: 10 * 60 * 1000, max: 5, scale: 'cmd' }), async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const wilaya = String(body.wilaya || '').trim().slice(0, 80);
    const com = String(body.com || '').trim().slice(0, 120);
    const addr = String(body.addr || '').trim().slice(0, 300);
    const notes = String(body.notes || '').trim().slice(0, 1000);
    const shipMethod = String(body.shipMethod || '').trim();
    const lines = body.lines;
    if (!name || !phone || !wilaya || !shipMethod || !Array.isArray(lines) || !lines.length) return res.status(400).json({ error: 'Données incomplètes' });
    if (lines.length > 200) return res.status(400).json({ error: 'Trop d’articles dans la commande' });
    if (!/\d/.test(phone)) return res.status(400).json({ error: 'Numéro de téléphone invalide' });
    if (shipMethod !== 'home' && shipMethod !== 'stopdesk') return res.status(400).json({ error: 'Mode de livraison invalide' });
    if (await rules.isBlocked(phone)) return res.status(403).json({ error: 'Impossible de commander avec ce numéro. Contacte-nous sur WhatsApp.' });
    const id = generateId();
    const ref = String(body.ref || '').trim().slice(0, 40) || generateRef();
    const tsToken = String(body.turnstileToken || body['cf-turnstile-response'] || '').slice(0, 4096);
    if (!(await verifyTurnstile(tsToken, req))) {
      /* Un double-envoi légitime (même référence + même téléphone) reste accepté
         même si le jeton Turnstile a déjà été consommé. */
      const dup = await query('SELECT id, ref, phone, wa_url FROM orders WHERE ref=$1', [ref]);
      const samePhone = dup.rows.length && String(dup.rows[0].phone || '').replace(/\D/g, '') === String(phone || '').replace(/\D/g, '');
      if (samePhone) {
        return res.json({ success: true, id: dup.rows[0].id, ref, wa_url: dup.rows[0].wa_url, duplicate: true });
      }
      return res.status(403).json({ error: 'Vérification anti-robot échouée. Recharge la page et réessaie.' });
    }
    if (lines.some((l) => !serKey(l))) return res.status(400).json({ error: 'Article invalide' });
    const cleanLines = lines.map((l) => ({
      id: String((l && l.id) || '').slice(0, 140),
      k: serKey(l),
      title: '',
      qty: Math.max(1, Math.min(999, Math.floor(Number(l && l.qty)) || 1)),
      price: 0,
      img: cleanOrderImg(l.img),
      style: String(l.style || ''),
      a: hexColor(l.a),
      b: hexColor(l.b),
      vol: Number(l.vol) > 0 ? Number(l.vol) : '',
      short: String(l.short || ''),
      author: String(l.author || '')
    }));
    /* Les montants ne viennent jamais du client : prix relus en base, frais de
       livraison recalculés avec la grille serveur. */
    const storeWhatsapp = await getSetting('store_whatsapp');
    const sc = await computeShipCost(shipMethod, wilaya);
    let need = new Map();
    let finalLines = cleanLines;
    let st = 0, tt = 0, wa = '', disc = 0, pcode = '';
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const existing = await client.query('SELECT id, ref, phone, wa_url FROM orders WHERE ref=$1', [ref]);
      if (existing.rows.length) {
        await client.query('ROLLBACK');
        /* On ne renvoie le lien WhatsApp (qui contient les données client)
           que si le numéro correspond : un renvoi légitime, pas une fuite. */
        const samePhone = String(existing.rows[0].phone || '').replace(/\D/g, '') === String(phone || '').replace(/\D/g, '');
        return res.json({ success: true, id: existing.rows[0].id, ref, wa_url: samePhone ? existing.rows[0].wa_url : undefined, duplicate: true });
      }
      need = aggLines(cleanLines);
      const bad = [];
      const byKey = new Map();
      for (const [k, q] of need) {
        const r = await client.query('SELECT name, type, lang, label, used, price, stock FROM series WHERE k=$1 AND active=TRUE FOR UPDATE', [k]);
        if (!r.rows.length || (Number(r.rows[0].stock) || 0) < q) { bad.push(k); continue; }
        byKey.set(k, r.rows[0]);
      }
      if (bad.length) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Stock insuffisant ou produit indisponible', items: bad });
      }
      /* Prix d'achat figé à la vente : le changer plus tard ne modifie pas les anciens bénéfices. */
      const costs = await getCosts(client);
      finalLines = cleanLines.map((l) => Object.assign({}, l, { title: lineTitle(byKey.get(l.k), l.vol), price: Math.max(0, Number(byKey.get(l.k).price) || 0) }, costs[l.k] != null ? { cost: costs[l.k] } : {}));
      st = finalLines.reduce((a, l) => a + l.price * l.qty, 0);
      if (body.coupon) {
        const cp = await rules.findCoupon(body.coupon);
        const r = rules.couponDiscount(cp, st);
        if (r.error) { await client.query('ROLLBACK'); return res.status(400).json({ error: r.error, coupon: true }); }
        disc = r.discount; pcode = cp.code;
      }
      tt = st - disc + sc;
      wa = buildWaUrl({ ref, storeWhatsapp, name, phone, wilaya, addr: addr || '', shipMethod, shipCost: sc, subTotal: st, total: tt, lines: finalLines });
      for (const [k, q] of need) {
        const up = await client.query('UPDATE series SET stock=stock-$1 WHERE k=$2 RETURNING stock, name', [q, k]);
        if (up.rows[0]) {
          await logMovement(client, { k, name: up.rows[0].name, delta: -q, stock_after: up.rows[0].stock, reason: 'Commande', ref });
        }
      }
      await client.query(
        `INSERT INTO orders (id,ref,name,phone,wilaya,com,addr,ship_method,ship_cost,sub_total,total,status,notes,wa_url,lines,stock_done,promo_code,discount) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'new',$12,$13,$14,TRUE,$15,$16)`,
        [id, ref, name, phone, String(wilaya), String(com||''), addr||'', shipMethod, sc, st, tt, String(notes||''), wa, safeStringify(finalLines), pcode, disc]
      );
      await client.query('COMMIT');
      if (pcode) {
        const all = await rules.getCoupons();
        const c = all.find((x) => x.code === pcode);
        if (c) { c.uses = (c.uses || 0) + 1; await rules.saveCoupons(all).catch(() => {}); }
      }
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ error: err.message || 'Erreur serveur' });
    } finally {
      client.release();
    }
    /* Les notifications (Telegram, alertes de stock) partent après la réponse :
       le client voit sa commande confirmée tout de suite. waitUntil garde la
       fonction Vercel en vie jusqu'à la fin de l'envoi. */
    waitUntil(Promise.all([
      notifyNewOrder({
        ref, name, phone, wilaya: String(wilaya), com: String(com||''), addr: addr||'',
        notes: String(notes||''), shipMethod, shipCost: sc, subTotal: st, discount: disc, promo: pcode, total: tt,
        lines: finalLines, created: new Date().toISOString()
      }).catch((e) => console.error('[telegram] :', e && e.message)),
      checkStockAlerts([...need.keys()]).catch((e) => console.error('[stock-alert] :', e && e.message))
    ]));
    return res.status(201).json({ success: true, id, ref, wa_url: wa, subTotal: st, shipCost: sc, discount: disc, total: tt });
  } catch (err) {
    console.error('[orders]', err && err.message);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
});

router.patch('/:id/status', authRequired, async (req, res) => {
  const id = String(req.params.id||'');
  if (!id) return res.status(400).json({ error: 'ID requis' });
  const { status, notes } = req.body || {};
  const allowed = ['new','confirmed','shipped','delivered','cancelled','returned'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Statut invalide' });
  try {
    const r = await setStatus(id, status, notes);
    if (!r) return res.status(404).json({ error: 'Commande introuvable' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Erreur serveur' });
  }
});

/* Change le statut d'une commande et remet ou reprend le stock comme à la main.
   notes absent : la note est gardée. Renvoie null si la commande n'existe pas. */
async function setStatus(id, status, notes) {
  const client = await pool.connect();
  let touched = [];
  try {
    await client.query('BEGIN');
    const exists = await client.query('SELECT id, ref, status, notes, lines, stock_done FROM orders WHERE id=$1 FOR UPDATE', [id]);
    if (exists.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }
    const row = exists.rows[0];
    const old = String(row.status || 'new');
    if (old !== status) {
      const restore = isActive(old) && RESTORE.includes(status);
      const consume = RESTORE.includes(old) && isActive(status);
      const done = row.stock_done === true;
      if (restore && done) {
        for (const [k, q] of aggLines(safeParse(row.lines, []))) {
          const up = await client.query('UPDATE series SET stock=stock+$1 WHERE k=$2 RETURNING stock, name', [q, k]);
          if (up.rows[0]) {
            await logMovement(client, { k, name: up.rows[0].name, delta: q, stock_after: up.rows[0].stock, reason: status === 'cancelled' ? 'Commande annulée' : 'Commande retournée', ref: row.ref });
          }
        }
        touched = [...aggLines(safeParse(row.lines, [])).keys()];
        await client.query('UPDATE orders SET stock_done=FALSE WHERE id=$1', [id]);
      } else if (consume && !done) {
        for (const [k, q] of aggLines(safeParse(row.lines, []))) {
          const before = await client.query('SELECT stock, name FROM series WHERE k=$1 FOR UPDATE', [k]);
          const oldSt = before.rows.length ? Number(before.rows[0].stock) || 0 : 0;
          await client.query('UPDATE series SET stock=GREATEST(stock-$1,0) WHERE k=$2', [q, k]);
          const after = await client.query('SELECT stock FROM series WHERE k=$1', [k]);
          const newSt = after.rows.length ? Number(after.rows[0].stock) || 0 : oldSt;
          if (before.rows.length) {
            await logMovement(client, { k, name: before.rows[0].name, delta: newSt - oldSt, stock_after: newSt, reason: 'Commande réactivée', ref: row.ref });
          }
        }
        touched = [...aggLines(safeParse(row.lines, [])).keys()];
        await client.query('UPDATE orders SET stock_done=TRUE WHERE id=$1', [id]);
      }
      await client.query('UPDATE orders SET status=$1, notes=$2 WHERE id=$3', [status, notes == null ? row.notes || '' : notes || '', id]);
    } else if (notes != null) {
      await client.query('UPDATE orders SET notes=$1 WHERE id=$2', [notes||'', id]);
    }
    await client.query('COMMIT');
    if (touched.length) await checkStockAlerts(touched);
    return { old: String(row.status || 'new') };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/* Modification d'une commande après l'appel de confirmation : coordonnées,
   livraison, quantités (stock ajusté) et note interne. */
router.patch('/:id', authRequired, async (req, res) => {
  const id = String(req.params.id || '');
  const b = req.body || {};
  const s = (v, m) => String(v == null ? '' : v).trim().slice(0, m);
  const client = await pool.connect();
  let touched = [];
  try {
    await client.query('BEGIN');
    const r = await client.query('SELECT * FROM orders WHERE id=$1 FOR UPDATE', [id]);
    if (!r.rows.length) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Commande introuvable' }); }
    const o = r.rows[0];
    const name = b.name != null ? s(b.name, 120) : o.name;
    const phone = b.phone != null ? s(b.phone, 40) : o.phone;
    const wilaya = b.wilaya != null ? s(b.wilaya, 80) : o.wilaya;
    const com = b.com != null ? s(b.com, 120) : o.com;
    const addr = b.addr != null ? s(b.addr, 300) : o.addr;
    const method = b.ship_method === 'home' || b.ship_method === 'stopdesk' ? b.ship_method : o.ship_method;
    const note = b.admin_note != null ? s(b.admin_note, 2000) : (o.admin_note || '');
    if (!name || !/\d/.test(phone) || !wilaya) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'Nom, téléphone et wilaya sont obligatoires' }); }
    let lines = safeParse(o.lines, []);
    if (Array.isArray(b.qty)) {
      const before = aggLines(lines);
      lines = lines.map((l, i) => Object.assign({}, l, { qty: Math.max(0, Math.min(999, Math.round(Number(b.qty[i] != null ? b.qty[i] : l.qty) || 0))) })).filter((l) => l.qty > 0);
      if (!lines.length) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'Il faut au moins un article (sinon annule la commande)' }); }
      const after = aggLines(lines);
      if (o.stock_done === true) {
        for (const k of new Set([...before.keys(), ...after.keys()])) {
          const d = (after.get(k) || 0) - (before.get(k) || 0);
          if (!d) continue;
          const up = await client.query('UPDATE series SET stock=GREATEST(stock-$1,0) WHERE k=$2 RETURNING stock, name', [d, k]);
          if (up.rows[0]) await logMovement(client, { k, name: up.rows[0].name, delta: -d, stock_after: up.rows[0].stock, reason: 'Commande modifiée', ref: o.ref });
          touched.push(k);
        }
      }
    }
    const sub = lines.reduce((a, l) => a + (Number(l.price) || 0) * l.qty, 0);
    const sc = wilaya !== o.wilaya || method !== o.ship_method ? await computeShipCost(method, wilaya) : Number(o.ship_cost) || 0;
    const disc = Math.min(sub, Number(o.discount) || 0);
    const total = sub - disc + sc;
    await client.query('UPDATE orders SET name=$1, phone=$2, wilaya=$3, com=$4, addr=$5, ship_method=$6, ship_cost=$7, sub_total=$8, total=$9, lines=$10, admin_note=$11, discount=$12 WHERE id=$13',
      [name, phone, wilaya, com, addr, method, sc, sub, total, safeStringify(lines), note, disc, id]);
    await client.query('COMMIT');
    if (touched.length) await checkStockAlerts(touched);
    res.json({ success: true, name, phone, wilaya, com, addr, ship_method: method, ship_cost: sc, sub_total: sub, discount: disc, total, lines, admin_note: note });
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  } finally { client.release(); }
});

router.delete('/:id', authRequired, async (req, res) => {
  const id = String(req.params.id||'');
  if (!id) return res.status(400).json({ error: 'ID requis' });
  const client = await pool.connect();
  let touched = [];
  try {
    await client.query('BEGIN');
    const r = await client.query('SELECT lines, status, stock_done FROM orders WHERE id=$1 FOR UPDATE', [id]);
    /* Commande livrée : les articles sont vendus, ils ne reviennent pas en stock. */
    if (r.rows.length && r.rows[0].stock_done === true && r.rows[0].status !== 'delivered') {
      for (const [k, q] of aggLines(safeParse(r.rows[0].lines, []))) {
        const up = await client.query('UPDATE series SET stock=stock+$1 WHERE k=$2 RETURNING stock, name', [q, k]);
        if (up.rows[0]) {
          await logMovement(client, { k, name: up.rows[0].name, delta: q, stock_after: up.rows[0].stock, reason: 'Suppression de commande', ref: id });
        }
      }
      touched = [...aggLines(safeParse(r.rows[0].lines, [])).keys()];
    }
    await client.query('DELETE FROM orders WHERE id=$1', [id]);
    await client.query('COMMIT');
    if (touched.length) await checkStockAlerts(touched);
    res.json({ success: true });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    res.status(500).json({ error: err.message || 'Erreur serveur' });
  } finally {
    client.release();
  }
});

/* Statut du transporteur → statut de la commande. N'avance que : jamais de retour en arrière,
   et une commande annulée, livrée ou retournée n'est plus touchée. */
const plain = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* « Non livré », « Pas encore livré » : surtout pas une livraison. */
const NEGATED = /(^|[^a-z])(non|pas|not)([^a-z]|$)|undelivered/;
function trackingToStatus(label) {
  const v = plain(label);
  if (!v || NEGATED.test(v)) return '';
  if (/retour en cours|return_in_transit|returning/.test(v)) return 'shipped';
  if (/retourn|retour recu|returned/.test(v)) return 'returned';
  if (/en cours de livraison|tentative|failed|attempt/.test(v)) return 'shipped';
  if (/\blivree?\b|delivered/.test(v)) return 'delivered';
  if (/ramass|transit|expedie\b|relais|dispatch|picked|out_for|pris en charge|accepted|en route|vers la|station|centre de tri|sorti en livraison/.test(v)) return 'shipped';
  return '';
}
const STEP = { new: 0, confirmed: 1, shipped: 2, delivered: 3, returned: 3 };
function advanceTo(cur, label) {
  cur = String(cur || 'new');
  const next = trackingToStatus(label);
  return next && cur in STEP && STEP[cur] < 3 && STEP[next] > STEP[cur] ? next : '';
}

/* Notifications : chaque changement de statut chez le transporteur devient un événement
   (cloche de l'admin). kind sert à l'icône et au titre côté interface. */
function eventKind(label) {
  const v = plain(label).replace(/[_\s-]+/g, ' ');
  if (/retour en cours|return in transit|returning/.test(v)) return 'returning';
  if (/retourn|retour recu|returned/.test(v)) return 'returned';
  if (/tentative|echou|failed|attempt|reporte|injoignable|non livre|not delivered|undelivered/.test(v)) return 'failed';
  if (NEGATED.test(v)) return 'info';
  if (/en cours de livraison|sorti en livraison|out for delivery|livreur|en livraison/.test(v)) return 'out';
  if (/\blivree?\b|delivered/.test(v)) return 'delivered';
  if (/annul|cancel|perdu|lost|incident|exception/.test(v)) return 'problem';
  if (/relais|stop ?desk|bureau|hub|centre|agence|arrive/.test(v)) return 'office';
  if (/pret|ready|en attente|pending|cree|created|enregistre|preparation|received/.test(v)) return 'ready';
  if (/ramass|transit|expedi|dispatch|picked|collect|vers|pris en charge|accepted|en route/.test(v)) return 'transit';
  return 'info';
}
async function noteTracking(o, status) {
  status = String(status || '').trim();
  if (!status || plain(status) === plain(o.tracking_status)) return;
  try {
    await query('INSERT INTO parcel_events (order_id, ref, client, carrier, tracking, status, kind) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [String(o.id), o.ref || '', o.name || '', o.carrier || '', o.tracking || '', status.slice(0, 200), eventKind(status)]);
  } catch (e) {
    console.error('[notif colis]', e.message);
  }
}

router.get('/notifications', authRequired, async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const items = await query('SELECT id, order_id, ref, client, carrier, tracking, status, kind, read, created_at FROM parcel_events ORDER BY created_at DESC, id DESC LIMIT $1', [limit]);
    const unread = await query('SELECT COUNT(*)::int AS n FROM parcel_events WHERE read=FALSE');
    res.json({ unread: unread.rows[0].n, items: items.rows });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

router.post('/notifications/read', authRequired, async (req, res) => {
  try {
    const id = req.body && req.body.id;
    if (id != null) await query('UPDATE parcel_events SET read=TRUE WHERE id=$1', [String(id)]);
    else await query('UPDATE parcel_events SET read=TRUE WHERE read=FALSE');
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

/* Vérifie le suivi des commandes en cours qui ont un colis, les moins récemment
   vérifiées d'abord : au-delà de la limite, elles passent à tour de rôle. */
async function syncTracking(limit) {
  const r = await query("SELECT id, ref, name, status, carrier, tracking, tracking_status FROM orders WHERE COALESCE(tracking,'')<>'' AND COALESCE(carrier,'')<>'' AND status IN ('new','confirmed','shipped') ORDER BY tracking_at ASC NULLS FIRST, created_at ASC LIMIT $1", [limit || 80]);
  const out = { checked: 0, changed: [], errors: 0 };
  for (let i = 0; i < r.rows.length; i += 5) {
    await Promise.all(r.rows.slice(i, i + 5).map(async (o) => {
      try {
        await query('UPDATE orders SET tracking_at=NOW() WHERE id=$1', [o.id]);
        const t = await carriers.getTracking(o.carrier, o.tracking);
        out.checked++;
        await noteTracking(o, t.status);
        await query('UPDATE orders SET tracking_status=$1 WHERE id=$2', [t.status, o.id]);
        const next = advanceTo(o.status, t.status);
        if (next && await setStatus(o.id, next)) out.changed.push({ ref: o.ref, from: o.status, to: next });
      } catch (e) {
        out.errors++;
        console.error('[suivi]', o.ref, e.message);
      }
    }));
  }
  return out;
}

router.post('/sync-tracking', authRequired, async (req, res) => {
  try {
    res.json(Object.assign({ success: true }, await syncTracking(80)));
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

module.exports = router;
module.exports.syncTracking = syncTracking;
module.exports.trackingToStatus = trackingToStatus;
module.exports.eventKind = eventKind;
module.exports.lineTitle = lineTitle;
