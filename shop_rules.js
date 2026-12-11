const { getSetting, setSetting } = require('./db');

/* Liste noire (numéros bloqués) et codes promo, stockés en JSON dans settings.
   Jamais renvoyés par l'API publique. */
const phoneKey = (p) => String(p || '').replace(/\D/g, '').slice(-9);

function parseList(v) {
  try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

function cleanBlacklist(list) {
  if (!Array.isArray(list)) return null;
  const seen = new Set();
  return list.slice(0, 2000).map((b) => ({
    phone: str(b && b.phone, 20).replace(/[^\d+]/g, ''),
    reason: str(b && b.reason, 200),
    at: str(b && b.at, 30) || new Date().toISOString()
  })).filter((b) => {
    const k = phoneKey(b.phone);
    if (k.length < 9 || seen.has(k)) return false;
    seen.add(k); return true;
  });
}

function cleanCoupons(list) {
  if (!Array.isArray(list)) return null;
  const seen = new Set();
  return list.slice(0, 200).map((c) => ({
    code: str(c && c.code, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, ''),
    type: c && c.type === 'amt' ? 'amt' : 'pct',
    value: Math.max(0, Math.round(Number(c && c.value) || 0)),
    min: Math.max(0, Math.round(Number(c && c.min) || 0)),
    max: Math.max(0, Math.round(Number(c && c.max) || 0)),
    uses: Math.max(0, Math.round(Number(c && c.uses) || 0)),
    on: !!(c && c.on)
  })).filter((c) => {
    if (c.code.length < 3 || !c.value || seen.has(c.code)) return false;
    if (c.type === 'pct' && c.value > 90) c.value = 90;
    seen.add(c.code); return true;
  });
}

async function getBlacklist() { return parseList(await getSetting('blacklist', '[]')); }
async function getCoupons() { return parseList(await getSetting('coupons', '[]')); }
async function saveCoupons(list) { await setSetting('coupons', JSON.stringify(list)); }

async function isBlocked(phone) {
  const k = phoneKey(phone);
  return !!k && (await getBlacklist()).some((b) => phoneKey(b.phone) === k);
}

/* Remise d'un code sur un sous-total, ou un message d'erreur. */
function couponDiscount(c, sub) {
  if (!c || !c.on) return { error: 'Code promo invalide' };
  if (c.max && c.uses >= c.max) return { error: 'Ce code promo a atteint sa limite' };
  if (c.min && sub < c.min) return { error: 'Ce code demande au moins ' + c.min + ' DA d’achat' };
  const d = c.type === 'amt' ? c.value : Math.round(sub * c.value / 100);
  return { discount: Math.max(0, Math.min(sub, d)) };
}
async function findCoupon(code) {
  const k = str(code, 30).toUpperCase();
  return k ? (await getCoupons()).find((c) => c.code === k) || null : null;
}

module.exports = { phoneKey, cleanBlacklist, cleanCoupons, getBlacklist, getCoupons, saveCoupons, isBlocked, couponDiscount, findCoupon };
