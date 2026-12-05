const app = require('../server');
const { ready } = require('../db');

module.exports = async (req, res) => {
  try {
    await ready();
  } catch (err) {
    console.error('[api] Base de données indisponible:', err && err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Service temporairement indisponible' }));
  }
  return app(req, res);
};
