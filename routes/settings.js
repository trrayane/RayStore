const express = require('express');
const { getSettings, setSetting } = require('../db');
const { authRequired } = require('../middleware/auth');
const { rateLimit } = require('../middleware/ratelimit');
const { getFees } = require('../shipping');
const rules = require('../shop_rules');
const { cleanCosts, getCosts, mergeCosts, num } = require('../report');

const router = express.Router();

/* Catégories affichées dans le hero (gérées dans Admin > Paramètres) :
   [{ fr, ar, type, img, on }], stockées en JSON dans settings.herocats. */
const MAX_CATS = 12;
function parseCats(v) {
  try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function cleanCats(list) {
  if (!Array.isArray(list)) return null;
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  return list.slice(0, MAX_CATS).map(c => ({
    fr: str(c && c.fr, 40),
    ar: str(c && c.ar, 40),
    type: str(c && c.type, 30).replace(/[^a-z]/g, ''),
    img: /^(https?:\/\/|\/)/i.test(str(c && c.img, 600)) ? str(c && c.img, 600) : '',
    on: !!(c && c.on)
  })).filter(c => c.fr);
}

/* Image du rond de chaque tuile « Acheter par catégorie » : { type: url }. */
function parseImgs(v) {
  try { const o = JSON.parse(v || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; }
}
function cleanImgs(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const out = {};
  for (const [k, v] of Object.entries(o).slice(0, 30)) {
    const ty = String(k).replace(/[^a-z]/g, '').slice(0, 30), u = String(v == null ? '' : v).trim().slice(0, 600);
    if (ty && /^(https?:\/\/|\/)/i.test(u)) out[ty] = u;
  }
  return out;
}

router.get('/', async (req, res) => {
  try {
    const [s, f] = await Promise.all([
      getSettings(['store_name', 'store_whatsapp', 'store_instagram', 'ship_home', 'ship_stopdesk', 'homesec_manga',
        'homesec_manhwa', 'homesec_novel', 'homesec_goods', 'herocats', 'catimg', 'admin_password_hash']),
      getFees().catch(() => null)
    ]);
    res.json({
      store: { name: s.store_name, whatsapp: s.store_whatsapp, instagram: s.store_instagram },
      ship: { home: s.ship_home, stopdesk: s.ship_stopdesk, fees: f ? f.fees : null },
      homesec: { manga: !!s.homesec_manga, manhwa: !!s.homesec_manhwa, novel: !!s.homesec_novel, goods: !!s.homesec_goods },
      herocats: parseCats(s.herocats),
      catimg: parseImgs(s.catimg),
      hasPasswordHash: !!s.admin_password_hash,
      turnstile: { site_key: process.env.TURNSTILE_SITE_KEY || '' }
    });
  } catch (e) {
    console.error('[settings]', e.message);
    res.status(503).json({ error: 'Base de données injoignable' });
  }
});

router.put('/', authRequired, async (req, res) => {
  const body = req.body || {};
  if (body.store) {
    if (body.store.name != null) await setSetting('store_name', body.store.name);
    if (body.store.whatsapp != null) await setSetting('store_whatsapp', body.store.whatsapp);
    if (body.store.instagram != null) await setSetting('store_instagram', body.store.instagram);
  }
  if (body.ship) {
    if (body.ship.home != null) await setSetting('ship_home', Number(body.ship.home) || 0);
    if (body.ship.stopdesk != null) await setSetting('ship_stopdesk', Number(body.ship.stopdesk) || 0);
  }
  if (body.homesec) {
    if (body.homesec.manga != null) await setSetting('homesec_manga', !!body.homesec.manga);
    if (body.homesec.manhwa != null) await setSetting('homesec_manhwa', !!body.homesec.manhwa);
    if (body.homesec.novel != null) await setSetting('homesec_novel', !!body.homesec.novel);
    if (body.homesec.goods != null) await setSetting('homesec_goods', !!body.homesec.goods);
  }
  if (body.herocats !== undefined) {
    const cats = cleanCats(body.herocats);
    if (!cats) return res.status(400).json({ error: 'herocats doit être une liste' });
    await setSetting('herocats', JSON.stringify(cats));
  }
  if (body.catimg !== undefined) {
    const imgs = cleanImgs(body.catimg);
    if (!imgs) return res.status(400).json({ error: 'catimg doit être un objet' });
    await setSetting('catimg', JSON.stringify(imgs));
  }
  res.json({ success: true });
});

/* Vérifie un code promo saisi au panier (n'expose jamais la liste des codes). */
router.post('/coupon', rateLimit({ windowMs: 10 * 60 * 1000, max: 20, scale: 'coupon' }), async (req, res) => {
  const b = req.body || {};
  const c = await rules.findCoupon(b.code);
  const r = rules.couponDiscount(c, Math.max(0, Number(b.sub) || 0));
  if (r.error) return res.status(400).json({ error: r.error });
  res.json({ code: c.code, type: c.type, value: c.value, min: c.min, discount: r.discount });
});

/* Réglages réservés à l'admin : liste noire et codes promo. */
router.get('/private', authRequired, async (req, res) => {
  const f = await getFees().catch(() => null);
  const fee = (await getSettings(['return_fee'])).return_fee;
  res.json({ costs: await getCosts(), return_fee: num(fee), blacklist: await rules.getBlacklist(), coupons: await rules.getCoupons(), fees_at: f ? f.at : 0, fees_src: f ? f.src : '' });
});
router.put('/private', authRequired, async (req, res) => {
  const b = req.body || {};
  if (b.blacklist !== undefined) {
    const l = rules.cleanBlacklist(b.blacklist);
    if (!l) return res.status(400).json({ error: 'blacklist doit être une liste' });
    await setSetting('blacklist', JSON.stringify(l));
  }
  if (b.coupons !== undefined) {
    const l = rules.cleanCoupons(b.coupons);
    if (!l) return res.status(400).json({ error: 'coupons doit être une liste' });
    await rules.saveCoupons(l);
  }
  if (b.costs !== undefined) {
    const c = cleanCosts(b.costs);
    if (!c) return res.status(400).json({ error: 'costs doit être un objet' });
    await mergeCosts(c);
  }
  if (b.return_fee !== undefined) await setSetting('return_fee', num(b.return_fee));
  res.json({ success: true });
});
router.post('/ship-refresh', authRequired, async (req, res) => {
  try {
    const f = await getFees(true);
    if (!f) return res.status(503).json({ error: 'Transporteur Anderson non configuré' });
    res.json({ fees: f.fees, at: f.at });
  } catch (e) { res.status(502).json({ error: e.message }); }
});

module.exports = router;
