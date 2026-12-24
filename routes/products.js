const express = require('express');
const { query, pool, safeParse, safeStringify } = require('../db');
const { authRequired } = require('../middleware/auth');
const { checkStockAlert, checkStockAlerts } = require('../stock_alerts');
const { logMovement, listMovements } = require('../stock_journal');

const router = express.Router();

const BOOKS = ['manga', 'manhwa', 'novel'];
const GOODS = ['figurine', 'poster', 'apparel', 'accessory', 'cards', 'deco', 'plush', 'mug', 'sticker', 'jewelry', 'stationery', 'bag', 'phonecase'];
const TYPES = [...BOOKS, ...GOODS];
const DEMOS = ['shonen', 'seinen', 'shojo', 'josei', 'isekai'];
const GENRES = ['action', 'fantasy', 'romance', 'drama', 'horror', 'mystery', 'scifi', 'comedy', 'sport'];

function normSeries(s = {}) {
  const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#5b3b7a');
  const type = TYPES.includes(s.type) ? s.type : 'manga';
  const isGood = GOODS.includes(type);
  const lang = isGood ? '' : ['en', 'fr', 'ar'].includes(s.lang) ? s.lang : 'fr';
  const genresArr = Array.isArray(s.genres) ? s.genres : [];
  const genres = isGood ? [] : genresArr.filter((g) => DEMOS.includes(g) || GENRES.includes(g));
  const volsArr = Array.isArray(s.vols) ? s.vols : [];
  const vols = isGood ? [1] : volsArr.map((n) => Number(n)).filter((n) => n > 0);
  const price = Math.max(0, Number(s.price) || 0);
  const oldv = Number(s.old) > price ? Number(s.old) : 0;
  const style = TYPES.includes(s.style) ? s.style : type;
  return {
    k: String(s.k || '').trim().slice(0, 120),
    name: String(s.name || '').trim().slice(0, 300),
    short: String(s.short || '').trim().slice(0, 200),
    type,
    lang,
    genres,
    vols,
    price,
    old: oldv,
    style,
    a: hex(s.a),
    b: hex(s.b),
    label: s.label === 'book' ? 'book' : '',
    feat: !!s.feat,
    img: String(s.img || '').slice(0, 4000000),
    art: String(s.art || '').slice(0, 4000000),
    author: String(s.author || '').trim().slice(0, 160),
    desc: String(s.desc || '').slice(0, 8000),
    stock: (s.stock == null || s.stock === '') ? 99 : Math.max(0, Math.floor(Number(s.stock) || 0)),
    used: !!s.used,
    active: s.active === false ? false : true,
    sort_order: Number(s.sort_order) || 0
  };
}

router.get('/', async (req, res) => {
  try {
    const result = await query(`SELECT k,name,short,type,lang,genres,price,old,stock,vols,style,a,b,label,feat,img,art,author,description,active,sort_order,used FROM series WHERE active=TRUE ORDER BY sort_order DESC, updated_at DESC, k ASC`);
    res.json(result.rows.map((r) => ({ ...r, genres: safeParse(r.genres, []), vols: safeParse(r.vols, []), feat: !!r.feat, active: !!r.active, desc: r.description || '' })));
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

router.get('/all', authRequired, async (req, res) => {
  try {
    const result = await query(`SELECT k,name,short,type,lang,genres,price,old,stock,vols,style,a,b,label,feat,img,art,author,description,active,sort_order,used FROM series ORDER BY sort_order DESC, updated_at DESC, k ASC`);
    res.json(result.rows.map((r) => ({ ...r, genres: safeParse(r.genres, []), vols: safeParse(r.vols, []), feat: !!r.feat, active: !!r.active, desc: r.description || '' })));
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

router.post('/', authRequired, async (req, res) => {
  try {
    const n = normSeries(req.body || {});
    if (!n.k || !n.name) return res.status(400).json({ error: 'Clé (k) et nom requis' });
    const exists = await query('SELECT k FROM series WHERE k=$1', [n.k]);
    if (exists.rows.length > 0) return res.status(409).json({ error: 'Cette clé existe déjà' });
    await query(
      `INSERT INTO series (k,name,short,type,lang,genres,price,old,stock,vols,style,a,b,label,feat,img,art,author,description,active,sort_order,used) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
      [n.k, n.name, n.short, n.type, n.lang, safeStringify(n.genres), n.price, n.old, n.stock, safeStringify(n.vols), n.style, n.a, n.b, n.label, n.feat, n.img, n.art, n.author, n.desc, n.active, n.sort_order, n.used]
    );
    await logMovement(null, { k: n.k, name: n.name, delta: n.stock, stock_after: n.stock, reason: 'Création produit', ref: '' });
    await checkStockAlert(n.k);
    res.status(201).json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

router.put('/replace', authRequired, async (req, res) => {
  const list = Array.isArray(req.body && req.body.series) ? req.body.series : [];
  const clean = list.map((s) => normSeries(s)).filter((s) => s.k && s.name);
  const before = await query('SELECT k, name, stock FROM series');
  const prev = {};
  before.rows.forEach((r) => { prev[r.k] = { name: r.name, stock: Number(r.stock) || 0 }; });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM series');
    for (const n of clean) {
      await client.query(
        `INSERT INTO series (k,name,short,type,lang,genres,price,old,stock,vols,style,a,b,label,feat,img,art,author,description,active,sort_order,used) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
        [n.k, n.name, n.short, n.type, n.lang, safeStringify(n.genres), n.price, n.old, n.stock, safeStringify(n.vols), n.style, n.a, n.b, n.label, n.feat, n.img, n.art, n.author, n.desc, n.active, n.sort_order, n.used]
      );
      const p = prev[n.k];
      if (!p) {
        if (n.stock) await logMovement(client, { k: n.k, name: n.name, delta: n.stock, stock_after: n.stock, reason: 'Ajout via import', ref: '' });
      } else if (p.stock !== n.stock) {
        await logMovement(client, { k: n.k, name: n.name, delta: n.stock - p.stock, stock_after: n.stock, reason: 'Import produit', ref: '' });
      }
    }
    for (const k of Object.keys(prev)) {
      if (!clean.some((n) => n.k === k)) {
        await logMovement(client, { k, name: prev[k].name, delta: -prev[k].stock, stock_after: 0, reason: 'Produit supprimé', ref: '' });
      }
    }
    await client.query('COMMIT');
    await checkStockAlerts(clean.map((s) => s.k));
    res.json({ success: true, count: clean.length });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

router.put('/:k', authRequired, async (req, res) => {
  try {
    const k = String(req.params.k || '').trim();
    if (!k) return res.status(400).json({ error: 'Clé requise' });
    const exists = await query('SELECT k, name, stock FROM series WHERE k=$1', [k]);
    if (exists.rows.length === 0) return res.status(404).json({ error: 'Introuvable' });
    const prevName = exists.rows[0].name;
    const prevStock = Number(exists.rows[0].stock) || 0;
    const n = normSeries({ ...req.body, k });
    /* Stock absent : on garde celui de la base (des ventes ont pu le changer). */
    if (!req.body || req.body.stock == null || req.body.stock === '') n.stock = null;
    const up = await query(
      `UPDATE series SET name=$1,short=$2,type=$3,lang=$4,genres=$5,price=$6,old=$7,stock=COALESCE($8,stock),vols=$9,style=$10,a=$11,b=$12,label=$13,feat=$14,img=$15,art=$16,author=$17,description=$18,active=$19,sort_order=$20,used=COALESCE($22,used) WHERE k=$21 RETURNING stock`,
      [n.name, n.short, n.type, n.lang, safeStringify(n.genres), n.price, n.old, n.stock, safeStringify(n.vols), n.style, n.a, n.b, n.label, n.feat, n.img, n.art, n.author, n.desc, n.active, n.sort_order, k, req.body && req.body.used != null ? n.used : null]
    );
    if (n.stock != null && up.rows.length && prevStock !== n.stock) {
      await logMovement(null, { k, name: n.name || prevName, delta: n.stock - prevStock, stock_after: n.stock, reason: 'Correction stock', ref: '' });
    }
    await checkStockAlert(k);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

router.delete('/:k', authRequired, async (req, res) => {
  try {
    const k = String(req.params.k || '').trim();
    if (!k) return res.status(400).json({ error: 'Clé requise' });
    const prev = await query('SELECT name, stock FROM series WHERE k=$1', [k]);
    await query('DELETE FROM series WHERE k=$1', [k]);
    if (prev.rows.length) {
      const st = Number(prev.rows[0].stock) || 0;
      if (st) await logMovement(null, { k, name: prev.rows[0].name, delta: -st, stock_after: 0, reason: 'Produit supprimé', ref: '' });
    }
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Erreur serveur' });
  }
});

module.exports = router;
