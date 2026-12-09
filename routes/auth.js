const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getSetting, setSetting } = require('../db');

const router = express.Router();

const jwtSecret = async () => process.env.JWT_SECRET || await getSetting('jwt_secret');

async function currentHashOrInit() {
  let hash = await getSetting('admin_password_hash');
  if (!hash) {
    if (!process.env.ADMIN_PASSWORD) {
      const err = new Error("Mot de passe administrateur non configuré : définis ADMIN_PASSWORD dans l'environnement.");
      err.status = 503;
      throw err;
    }
    hash = await bcrypt.hash(String(process.env.ADMIN_PASSWORD), 10);
    await setSetting('admin_password_hash', hash);
  }
  return hash;
}

router.post('/login', async (req, res) => {
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ error: 'Mot de passe requis' });
  let hash;
  try {
    hash = await currentHashOrInit();
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message });
  }
  const ok = await bcrypt.compare(String(password), hash);
  if (!ok) return res.status(401).json({ error: 'Mot de passe incorrect' });
  const token = jwt.sign({ role: 'admin' }, await jwtSecret(), { expiresIn: '7d' });
  res.json({ token });
});

router.post('/change-password', async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Ancien et nouveau mot de passe requis' });
  if (String(newPassword).length < 8) return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères' });
  let hash;
  try {
    hash = await currentHashOrInit();
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.message });
  }
  const ok = await bcrypt.compare(String(currentPassword), hash);
  if (!ok) return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
  const newHash = await bcrypt.hash(String(newPassword), 10);
  await setSetting('admin_password_hash', newHash);
  res.json({ success: true });
});

router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.json({ authenticated: false });
  try {
    jwt.verify(token, await jwtSecret());
    return res.json({ authenticated: true, role: 'admin' });
  } catch (err) {
    return res.json({ authenticated: false });
  }
});

module.exports = router;
