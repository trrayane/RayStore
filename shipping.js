const { getSetting } = require('./db');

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

async function computeShipCost(method, wilaya) {
  const setting = method === 'stopdesk' ? 'ship_stopdesk' : 'ship_home';
  const base = Number(await getSetting(setting)) || 0;
  return Math.max(0, base + shipAdd(method, wilayaCode(wilaya)));
}

module.exports = { computeShipCost, wilayaCode };
