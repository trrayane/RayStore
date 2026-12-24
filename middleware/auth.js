const jwt = require('jsonwebtoken');
const { getSettings } = require('../db');

/* La clé de signature dépend du mot de passe : le changer déconnecte toutes les sessions. */
async function jwtKey() {
  const s = await getSettings(['jwt_secret', 'admin_password_hash']);
  const secret = process.env.JWT_SECRET || s.jwt_secret;
  if (!secret) throw new Error('JWT_SECRET manquant');
  return secret + '.' + (s.admin_password_hash || '');
}

async function authRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  let key;
  try { key = await jwtKey(); } catch (e) {
    console.error('[auth]', e.message);
    return res.status(503).json({ error: 'Service temporairement indisponible' });
  }
  try {
    req.user = jwt.verify(token, key);
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
  next();
}

module.exports = { authRequired, jwtKey };
