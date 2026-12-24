/* Limite de tentatives partagée entre toutes les instances : compteur en base,
   avec repli en mémoire si la base ne répond pas. */
const { query } = require('../db');
const buckets = new Map();
let lastClean = 0;

function ipOf(req) {
  return String(
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.headers['x-real-ip'] ||
    (req.socket && req.socket.remoteAddress) ||
    'inconnu'
  );
}

async function dbHit(key, winMs) {
  if (Math.random() < 0.02) await query('DELETE FROM rate_limits WHERE reset_at < NOW()');
  const r = await query(
    `INSERT INTO rate_limits (key, n, reset_at) VALUES ($1, 1, NOW() + $2::int * INTERVAL '1 millisecond')
     ON CONFLICT (key) DO UPDATE SET
       n = CASE WHEN rate_limits.reset_at < NOW() THEN 1 ELSE rate_limits.n + 1 END,
       reset_at = CASE WHEN rate_limits.reset_at < NOW() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
     RETURNING n`, [key, winMs]);
  return r.rows[0].n;
}

function memoryHit(key, win) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || now - b.start > win) {
    b = { start: now, n: 0 };
    buckets.set(key, b);
    if (now - lastClean > win && buckets.size > 3000) {
      for (const [k, v] of buckets) {
        if (now - v.start > win) buckets.delete(k);
      }
      lastClean = now;
    }
  }
  b.n++;
  return b.n;
}

function rateLimit({ windowMs, max, scale } = {}) {
  const win = windowMs || 10 * 60 * 1000;
  const limit = max || 10;
  return async function (req, res, next) {
    const key = 'rl:' + (scale ? scale + ':' : '') + ipOf(req);
    let n;
    try {
      n = await dbHit(key, win);
    } catch (err) {
      console.error('[ratelimit] base indisponible, repli mémoire:', err && err.message);
      n = memoryHit(key, win);
    }
    if (n > limit) {
      return res.status(429).json({ error: 'Trop de requêtes. Réessaie dans quelques minutes.' });
    }
    return next();
  };
}

module.exports = { rateLimit };
