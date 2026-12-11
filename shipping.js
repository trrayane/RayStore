const { getSetting, setSetting } = require('./db');

/* Grille tarifaire de livraison — barème Yalidine Express e-commerce (départ Alger 16).
   Doit rester alignée avec les constantes du front (index.html). */
const ZONE_ADD = {
  home: [0, 100, 300, 450, 900, 1100],
  stopdesk: [0, 0, 150, 300, 700, 800]
};
const ZONES = {
  couronne: [9, 35, 42],
  nord: [2, 4, 5, 6, 10, 13, 14, 15, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 34, 36, 38, 40, 41, 43, 44, 46],
  hautesPlaines: [3, 7, 12, 17, 30, 39, 47, 48, 51],
  sudProfond: [1, 8, 55, 57, 58],
  grandSud: [11, 32, 33, 37, 49, 50, 52, 53, 54, 56]
};
const NEW_OF_WILAYAS = { 59: 3, 60: 5, 61: 7, 62: 12, 63: 13, 64: 14, 65: 17, 66: 17, 67: 26, 68: 28, 69: 32 };

function wilayaCode(wilaya) {
  const m = String(wilaya == null ? '' : wilaya).match(/^\s*(\d{1,2})/);
  return m ? Number(m[1]) : 0;
}

function zoneOf(code) {
  let w = Number(code) || 16;
  w = NEW_OF_WILAYAS[w] || w;
  if (w === 16) return 0;
  if (ZONES.couronne.includes(w)) return 1;
  if (ZONES.nord.includes(w)) return 2;
  if (ZONES.hautesPlaines.includes(w)) return 3;
  if (ZONES.sudProfond.includes(w)) return 4;
  if (ZONES.grandSud.includes(w)) return 5;
  return 2;
}

function shipAdd(method, code) {
  const key = method === 'stopdesk' ? 'stopdesk' : 'home';
  return ZONE_ADD[key][zoneOf(code)] || 0;
}

/* Tarifs réels du transporteur (Anderson), copiés en base (settings.ship_fees)
   et rafraîchis toutes les 12 h : le site affiche les mêmes prix que le
   transporteur. Sans transporteur joignable, repli sur la grille par zones. */
const FEES_TTL = 12 * 3600 * 1000;
let feesMem = { at: 0, data: null };

async function getFees(force) {
  if (!force && feesMem.data && Date.now() - feesMem.at < 10 * 60 * 1000) return feesMem.data;
  let saved = null;
  try { saved = JSON.parse((await getSetting('ship_fees', '')) || 'null'); } catch (e) { saved = null; }
  const carriers = require('./carriers');
  if ((force || !saved || !saved.at || Date.now() - saved.at > FEES_TTL) && carriers.available().anderson) {
    try {
      const fees = await carriers.andFees();
      if (Object.keys(fees).length > 20) {
        saved = { at: Date.now(), src: 'anderson', fees };
        await setSetting('ship_fees', JSON.stringify(saved));
      }
    } catch (e) {
      console.error('[ship-fees]', e.message);
      if (force) throw e;
    }
  }
  feesMem = { at: Date.now(), data: saved && saved.fees ? saved : null };
  return feesMem.data;
}

async function computeShipCost(method, wilaya) {
  const code = wilayaCode(wilaya);
  const f = await getFees().catch(() => null);
  const row = f && f.fees[NEW_OF_WILAYAS[code] || code];
  if (row) {
    const v = method === 'stopdesk' ? row[1] : row[0];
    if (v > 0) return v;
    if (method === 'stopdesk' && row[0] > 0) return row[0];
  }
  const setting = method === 'stopdesk' ? 'ship_stopdesk' : 'ship_home';
  const base = Number(await getSetting(setting)) || 0;
  return Math.max(0, base + shipAdd(method, code));
}

module.exports = { computeShipCost, wilayaCode, getFees };
