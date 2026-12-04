/* Rate limiting distribué.
   En production (Vercel serverless), utilise Upstash Redis via l'API REST si
   UPSTASH_REDIS_REST_URL/TOKEN (ou KV_REST_API_URL/TOKEN) sont définis : le
   compteur est alors partagé entre toutes les instances. Sinon, repli sur un
   compteur mémoire (dev local uniquement, non fiable en multi-instances). */
const buckets = new Map();
let lastClean = 0;

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const REDIS_ON = !!(REDIS_URL && REDIS_TOKEN);

function ipOf(req) {
  return String(
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.headers['x-real-ip'] ||
    (req.socket && req.socket.remoteAddress) ||
    'inconnu'
  );
}

async function redisHit(key, winMs) {
  const r = await fetch(REDIS_URL.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify([['INCR', key], ['PEXPIRE', key, String(winMs)]]),
    signal: AbortSignal.timeout(1500)
  });
  if (!r.ok) throw new Error('Redis HTTP ' + r.status);
  const data = await r.json();
  return Number(data && data[0] && data[0].result) || 0;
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
    if (REDIS_ON) {
      let n = null;
      try {
        n = await redisHit(key, win);
      } catch (err) {
        console.error('[ratelimit] Redis indisponible, repli mémoire:', err && err.message);
      }
      if (n !== null) {
        if (n > limit) {
          return res.status(429).json({ error: 'Trop de requêtes. Réessaie dans quelques minutes.' });
        }
        return next();
      }
    }
    if (memoryHit(key, win) > limit) {
      return res.status(429).json({ error: 'Trop de requêtes. Réessaie dans quelques minutes.' });
    }
    return next();
  };
}

module.exports = { rateLimit };
