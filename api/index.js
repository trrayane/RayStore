const app = require('../server');
const { ready } = require('../db');
const { autoMigrate } = require('../auto_migrate');
const maintenance = require('../maintenance');

module.exports = async (req, res) => {
  /* La page « site en construction » doit s'afficher même si la base est
     indisponible : on la sert avant toute connexion à la base. */
  const url = req.url || '';
  if (url !== '/api/health' && maintenance.enabled() && !maintenance.grantBypass(req, res)) {
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Retry-After', '3600');
    if (url === '/api' || url.startsWith('/api/')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return res.end(JSON.stringify({ error: 'Site en construction' }));
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(maintenance.page());
  }
  try {
    await ready();
  } catch (err) {
    console.error('[api] Base de données indisponible:', err && err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Service temporairement indisponible' }));
  }
  autoMigrate().catch(() => {});
  return app(req, res);
};
