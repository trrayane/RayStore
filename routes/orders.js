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
    const result = await query(`SELECT id, ref, name, phone, wilaya, com, addr, ship_method, ship_cost, sub_total, total, status, notes, wa_url, lines, carrier, tracking, tracking_status, label_url, created_at, updated_at FROM orders ORDER BY created_at DESC LIMIT $1 OFFSET $2`, [limit, offset]);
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
    const todayRow = (await query("SELECT COALESCE(SUM(total),0) as s FROM orders WHERE created_at::date = CURRENT_DATE AND status NOT IN ('cancelled','returned')")).rows[0];
    res.json({ total, new: newc, confirmed: conf, shipped: ship, delivered: deliv, cancelled: canc, returned: ret, revenue: Number(revRow.s)||0, today: Number(todayRow.s)||0 });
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
    await query('UPDATE orders SET tracking_status=$1 WHERE id=$2', [t.status, o.id]);
    res.json({ success: true, status: t.status, history: t.history || [] });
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
  try {
    const p = await carriers.createParcel(carrier, op, opts);
    await query('UPDATE orders SET carrier=$1, tracking=$2, tracking_status=$3, label_url=$4 WHERE id=$5',
      [carrier, p.tracking, p.status || '', p.label || '', orderId]);
    res.json({ success: true, carrier, tracking: p.tracking, status: p.status || '', label: p.label || '' });
  } catch (e) {
    res.status(502).json({ error: e.message });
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
    const cleanLines = lines.map((l) => ({
      id: l.id,
      k: serKey(l),
      title: String(l.title || ''),
      qty: Math.max(1, Math.min(999, Number(l.qty) || 1)),
      price: 0,
      img: cleanOrderImg(l.img),
      style: String(l.style || ''),
      a: String(l.a || ''),
      b: String(l.b || ''),
      vol: l.vol == null ? '' : l.vol,
      short: String(l.short || ''),
      author: String(l.author || '')
    }));
    /* Les montants ne viennent jamais du client : prix relus en base, frais de
       livraison recalculés avec la grille serveur. */
    const storeWhatsapp = await getSetting('store_whatsapp');
    const sc = await computeShipCost(shipMethod, wilaya);
    let need = new Map();
    let finalLines = cleanLines;
    let st = 0, tt = 0, wa = '';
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
      const priceByKey = new Map();
      for (const [k, q] of need) {
        const r = await client.query('SELECT price, stock FROM series WHERE k=$1 FOR UPDATE', [k]);
        if (!r.rows.length || (Number(r.rows[0].stock) || 0) < q) { bad.push(k); continue; }
        priceByKey.set(k, Math.max(0, Number(r.rows[0].price) || 0));
      }
      if (bad.length) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Stock insuffisant ou produit indisponible', items: bad });
      }
      finalLines = cleanLines.map((l) => Object.assign({}, l, { price: priceByKey.get(l.k) || 0 }));
      st = finalLines.reduce((a, l) => a + l.price * l.qty, 0);
      tt = st + sc;
      wa = buildWaUrl({ ref, storeWhatsapp, name, phone, wilaya, addr: addr || '', shipMethod, shipCost: sc, subTotal: st, total: tt, lines: finalLines });
      for (const [k, q] of need) {
        const up = await client.query('UPDATE series SET stock=stock-$1 WHERE k=$2 RETURNING stock, name', [q, k]);
        if (up.rows[0]) {
          await logMovement(client, { k, name: up.rows[0].name, delta: -q, stock_after: up.rows[0].stock, reason: 'Commande', ref });
        }
      }
      await client.query(
        `INSERT INTO orders (id,ref,name,phone,wilaya,com,addr,ship_method,ship_cost,sub_total,total,status,notes,wa_url,lines,stock_done) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'new',$12,$13,$14,TRUE)`,
        [id, ref, name, phone, String(wilaya), String(com||''), addr||'', shipMethod, sc, st, tt, String(notes||''), wa, safeStringify(finalLines)]
      );
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ error: err.message || 'Erreur serveur' });
    } finally {
      client.release();
    }
    await Promise.all([
      notifyNewOrder({
        ref, name, phone, wilaya: String(wilaya), com: String(com||''), addr: addr||'',
        notes: String(notes||''), shipMethod, shipCost: sc, subTotal: st, total: tt,
        lines: finalLines, created: new Date().toISOString()
      }).catch((e) => console.error('[telegram] :', e && e.message)),
      checkStockAlerts([...need.keys()])
    ]);
    return res.status(201).json({ success: true, id, ref, wa_url: wa, subTotal: st, shipCost: sc, total: tt });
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
  const client = await pool.connect();
  let touched = [];
  try {
    await client.query('BEGIN');
    const exists = await client.query('SELECT id, ref, status, lines, stock_done FROM orders WHERE id=$1 FOR UPDATE', [id]);
    if (exists.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Commande introuvable' });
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
      await client.query('UPDATE orders SET status=$1, notes=$2 WHERE id=$3', [status, notes||'', id]);
    } else if (notes != null) {
      await client.query('UPDATE orders SET notes=$1 WHERE id=$2', [notes||'', id]);
    }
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

router.delete('/:id', authRequired, async (req, res) => {
  const id = String(req.params.id||'');
  if (!id) return res.status(400).json({ error: 'ID requis' });
  const client = await pool.connect();
  let touched = [];
  try {
    await client.query('BEGIN');
    const r = await client.query('SELECT lines, stock_done FROM orders WHERE id=$1 FOR UPDATE', [id]);
    if (r.rows.length && r.rows[0].stock_done === true) {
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

module.exports = router;
