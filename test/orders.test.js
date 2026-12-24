/* Tests commandes et stock sur une base Postgres en mémoire (PGlite).
   Toutes les clés externes sont vidées AVANT de charger le serveur : ni la vraie
   base, ni Telegram, ni un transporteur ne peuvent être touchés. */
for (const k of Object.keys(process.env)) if (/^(TELEGRAM|CLOUDINARY|YALIDINE|ZREXPRESS|ANDERSON|UPSTASH|KV_|TURNSTILE|POSTGRES|DATABASE)/.test(k)) delete process.env[k];
for (const k of ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET',
  'YALIDINE_API_ID', 'YALIDINE_API_TOKEN', 'ZREXPRESS_API_KEY', 'ZREXPRESS_TENANT_ID', 'ANDERSON_API_TOKEN',
  'TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET_KEY', 'DATABASE_URL_UNPOOLED']) process.env[k] = '';
process.env.DATABASE_URL = 'postgres://test';
process.env.JWT_SECRET = 'test-secret';
process.env.ADMIN_PASSWORD = 'test-password';
process.env.MAINTENANCE_MODE = 'off';

const { PGlite } = require('@electric-sql/pglite');
const lite = new PGlite();
const run = async (text, params) => (params ? lite.query(text, params) : (await lite.exec(text)).pop() || { rows: [] });
require('pg').Pool = class {
  on() {}
  async connect() { return { query: run, release() {} }; }
};

const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
const { ready, migrate, query, getSetting } = require('../db');
const carriers = require('../carriers');
const { syncTracking } = require('../routes/orders');
const { trackingToStatus, eventKind } = require('../routes/orders');

let base, server, ip = 0, auth = '';
async function api(method, path, body, from) {
  const r = await fetch(base + path, {
    method, body: body && JSON.stringify(body),
    headers: { 'content-type': 'application/json', authorization: auth, 'x-forwarded-for': from || '10.0.0.' + (++ip) }
  });
  return { status: r.status, body: await r.json() };
}
const stock = async () => (await query('SELECT stock FROM series WHERE k=$1', ['naruto'])).rows[0].stock;
const order = (lines, extra) => api('POST', '/api/orders', Object.assign({ name: 'Test Client', phone: '0550000000', wilaya: '16 - Alger', com: 'Alger', addr: 'Rue 1', shipMethod: 'home', lines }, extra));
const line = { id: 'naruto-3', k: 'naruto', qty: 2, vol: 3 };

test.before(async () => {
  await ready();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = 'http://127.0.0.1:' + server.address().port;
  auth = 'Bearer ' + (await api('POST', '/api/auth/login', { password: 'test-password' })).body.token;
});
test.after(async () => { server.closeAllConnections(); server.close(); await lite.close(); });
test.beforeEach(async () => {
  await query('DELETE FROM orders WHERE id<>$1', ['']);
  await query('DELETE FROM series WHERE k<>$1', ['']);
  await query("INSERT INTO series (k,name,type,lang,price,stock,vols) VALUES ($1,'Naruto','manga','fr',1500,10,'[1,2,3]')", ['naruto']);
});

test('prix, titre et couleurs viennent du serveur, pas du client', async () => {
  const r = await order([Object.assign({ title: 'Faux', price: 1, a: '"><b>x', b: '#112233' }, line, { vol: 3 })]);
  assert.equal(r.status, 201);
  assert.equal(r.body.subTotal, 3000);
  const l = JSON.parse((await query('SELECT lines FROM orders WHERE id=$1', [r.body.id])).rows[0].lines)[0];
  assert.equal(l.title, 'Naruto Français \u2014 Tome 3');
  assert.deepEqual([l.a, l.b, l.vol], ['', '#112233', 3]);
  assert.equal(await stock(), 8);
  const x = await order([Object.assign({}, line, { vol: '<img src=x>' })]);
  assert.equal(JSON.parse((await query('SELECT lines FROM orders WHERE id=$1', [x.body.id])).rows[0].lines)[0].vol, '');
});

test('article sans identifiant, inconnu ou inactif refusé', async () => {
  assert.equal((await order([{ title: 'Gratuit', qty: 1 }])).status, 400);
  assert.equal((await order([line, { title: 'Gratuit', qty: 1 }])).status, 400);
  assert.equal((await order([null])).status, 400);
  assert.equal((await order([{ k: 'inconnu', qty: 1 }])).status, 409);
  await query('UPDATE series SET active=FALSE WHERE k=$1', ['naruto']);
  assert.equal((await order([line])).status, 409);
  assert.equal(await stock(), 10);
});

test('même référence renvoyée : une seule commande, stock pris une fois', async () => {
  const a = await order([line], { ref: 'CMD-TEST' }), b = await order([line], { ref: 'CMD-TEST' });
  assert.equal(b.body.id, a.body.id);
  assert.equal(await stock(), 8);
});

test('supprimer : rend le stock, sauf si la commande est livrée', async () => {
  const a = await order([line]);
  await api('DELETE', '/api/orders/' + a.body.id);
  assert.equal(await stock(), 10);
  const b = await order([line]);
  await api('PATCH', '/api/orders/' + b.body.id + '/status', { status: 'delivered' });
  await api('DELETE', '/api/orders/' + b.body.id);
  assert.equal(await stock(), 8);
});

test('annuler rend le stock une seule fois', async () => {
  const a = await order([line]);
  await api('PATCH', '/api/orders/' + a.body.id + '/status', { status: 'cancelled' });
  await api('DELETE', '/api/orders/' + a.body.id);
  assert.equal(await stock(), 10);
});

test('modifier un produit sans stock garde le stock de la base', async () => {
  await order([line]);
  const p = { name: 'Naruto', type: 'manga', lang: 'fr', price: 1600, vols: [1, 2, 3] };
  assert.equal((await api('PUT', '/api/products/naruto', p)).status, 200);
  assert.equal(await stock(), 8);
  assert.equal((await api('PUT', '/api/products/naruto', Object.assign({ stock: 0 }, p))).status, 200);
  assert.equal(await stock(), 0);
});

test('statuts transporteur : une négation n’est jamais une livraison', () => {
  for (const s of ['Non livré', 'Pas encore livré', 'non_livre', 'Not delivered', 'undelivered', 'Pas encore expédié']) assert.equal(trackingToStatus(s), '', s);
  assert.equal(eventKind('Non livré'), 'failed');
  assert.notEqual(eventKind('Pas encore livré'), 'delivered');
  assert.equal(trackingToStatus('Livré'), 'delivered');
  assert.equal(trackingToStatus('Livrée'), 'delivered');
  assert.equal(trackingToStatus('accepted_by_carrier'), 'shipped');
  assert.equal(trackingToStatus('Retourné au vendeur'), 'returned');
});

test('colis : deux clics simultanés n’en créent qu’un', async (t) => {
  let made = 0;
  t.mock.method(carriers, 'available', () => ({ anderson: true }));
  t.mock.method(carriers, 'createParcel', async () => { made++; await new Promise((r) => setTimeout(r, 50)); return { tracking: 'TRK' + made, status: 'Prête', label: '' }; });
  const id = (await order([line])).body.id;
  const p = () => api('POST', '/api/orders/' + id + '/parcel', { carrier: 'anderson' });
  const r = await Promise.all([p(), p()]);
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 409]);
  assert.equal(made, 1);
});

test('colis : un refus libère la commande, une absence de réponse la garde', async (t) => {
  t.mock.method(carriers, 'available', () => ({ anderson: true }));
  let err = new Error('Commune invalide');
  const m = t.mock.method(carriers, 'createParcel', async () => { throw err; });
  const id = (await order([line])).body.id;
  const p = () => api('POST', '/api/orders/' + id + '/parcel', { carrier: 'anderson' });
  assert.equal((await p()).body.error, 'Commune invalide');
  err = Object.assign(new Error('x'), { name: 'TimeoutError' });
  assert.match((await p()).body.error, /Vérifie sur son site/);
  assert.equal((await p()).status, 409);
  assert.equal(m.mock.callCount(), 2);
});

test('suivi : au-delà de la limite, les colis passent à tour de rôle', async (t) => {
  const seen = [];
  t.mock.method(carriers, 'getTracking', async (c, n) => { seen.push(n); if (n === 'T1') throw new Error('panne'); return { status: 'vers_wilaya' }; });
  for (const n of ['T1', 'T2', 'T3']) {
    const id = (await order([Object.assign({}, line, { qty: 1 })])).body.id;
    await query("UPDATE orders SET carrier='anderson', tracking=$1 WHERE id=$2", [n, id]);
  }
  await syncTracking(1); await syncTracking(1); await syncTracking(1);
  assert.deepEqual(seen, ['T1', 'T2', 'T3']);
});

test('limite de tentatives : partagée en base, puis remise à zéro', async () => {
  const hit = () => api('POST', '/api/settings/coupon', { code: 'X' }, '9.9.9.9');
  for (let i = 0; i < 20; i++) assert.equal((await hit()).status, 400);
  assert.equal((await hit()).status, 429);
  await query("UPDATE rate_limits SET reset_at=NOW() - INTERVAL '1 second'");
  assert.equal((await hit()).status, 400);
});

test('réglages, export et pages admin', async () => {
  const s = (await api('GET', '/api/settings')).body;
  assert.equal(s.store.name, 'raystore');
  assert.equal(s.ship.home, 600);
  assert.equal(s.homesec.manga, true);
  await api('PUT', '/api/settings/private', { coupons: [{ code: 'RAY10', type: 'pct', value: 10, on: true }] });
  const e = (await api('GET', '/api/export/json')).body;
  assert.equal(e.settings.coupons[0].code, 'RAY10');
  assert.equal(e.series[0].stock, 10);
  assert.ok(await getSetting('schema_version'));
  for (const p of ['/admin/clients', '/admin/coupons']) assert.equal((await fetch(base + p)).status, 200);
});

test('occasion : champ gardé, repris dans la commande et la fiche Google', async () => {
  const p = { name: 'Naruto', type: 'manga', lang: 'fr', price: 1500, vols: [1, 2, 3] };
  await api('PUT', '/api/products/naruto', Object.assign({ used: true }, p));
  await api('PUT', '/api/products/naruto', p);
  assert.equal((await api('GET', '/api/products')).body[0].used, true);
  const o = await order([line]);
  assert.equal(JSON.parse((await query('SELECT lines FROM orders WHERE id=$1', [o.body.id])).rows[0].lines)[0].title, 'Naruto Français \u2014 Tome 3 (Occasion)');
  assert.match(await (await fetch(base + '/p/naruto-3')).text(), /UsedCondition/);
  await api('PUT', '/api/products/naruto', Object.assign({ used: false }, p));
  assert.equal((await api('GET', '/api/products')).body[0].used, false);
});

test('occasion : les anciens noms deviennent le champ, sans changer l’ordre du catalogue', async () => {
  await query("INSERT INTO series (k,name,type,updated_at) VALUES ($1,'Tokyo Revengers — Tome 2 ( Occasion )','manga','2026-01-01')", ['tr2']);
  await query('DELETE FROM settings WHERE key=$1', ['schema_version']);
  await migrate();
  const r = (await query('SELECT name, used, updated_at FROM series WHERE k=$1', ['tr2'])).rows[0];
  assert.deepEqual([r.name, r.used, r.updated_at.toISOString().slice(0, 10)], ['Tokyo Revengers — Tome 2', true, '2026-01-01']);
  assert.equal((await query('SELECT used FROM series WHERE k=$1', ['naruto'])).rows[0].used, false);
  const title = async (p) => /<title>([^<]*)/.exec(await (await fetch(base + p)).text())[1];
  assert.equal(await title('/p/tr2-2'), 'Tokyo Revengers — Tome 2 (Occasion) | raystore');
  assert.equal(await title('/p/naruto-3'), 'Naruto Français — Tome 3 | raystore');
});

test('changer le mot de passe déconnecte les autres sessions', async () => {
  const r = await api('POST', '/api/auth/change-password', { currentPassword: 'test-password', newPassword: 'nouveau-passe' });
  assert.equal(r.status, 200);
  assert.equal((await api('GET', '/api/orders')).status, 401);
  auth = 'Bearer ' + r.body.token;
  assert.equal((await api('GET', '/api/orders')).status, 200);
});

test('bénéfice : remise, retour, prix d’achat figé à la vente et jamais public', async () => {
  await query("INSERT INTO series (k,name,type,price,stock) VALUES ($1,'Mug','mug',1000,10)", ['mug']);
  const done = async (lines, status, extra) => { const o = await order(lines, extra); assert.equal(o.status, 201); await api('PATCH', '/api/orders/' + o.body.id + '/status', { status }); };
  await api('PUT', '/api/settings/private', { costs: { naruto: 900 }, return_fee: 200, coupons: [{ code: 'RAY10', type: 'pct', value: 10, on: true }] });
  const mug = { id: 'mug-1', k: 'mug', qty: 1 };
  await done([line, mug], 'delivered', { coupon: 'RAY10' });        // 4000 − 400 ; naruto 2700 − 1800 = 900 ; mug sans prix
  await done([line], 'returned', { wilaya: '31 - Oran' });           // − 200
  await done([line], 'shipped');
  await done([line], 'cancelled');
  await api('PUT', '/api/settings/private', { costs: { naruto: 1400 } });
  let r = (await api('GET', '/api/orders/report')).body;
  assert.deepEqual(r.total, { delivered: 1, returned: 1, sales: 3600, cost: 1800, fees: 200, profit: 700, unknown: 1, pending: 1 });
  assert.deepEqual(r.wilayas.map((w) => [w.w, w.delivered, w.returned]), [[16, 1, 0], [31, 0, 1]]);
  assert.deepEqual(r.products.map((p) => [p.k, p.delivered, p.returned, p.profit, p.unknown]), [['naruto', 2, 2, 700, 0], ['mug', 1, 0, 0, 1]]);
  await api('PUT', '/api/settings/private', { costs: { mug: 400 } }); // saisi après la vente : complète l'ancien bénéfice
  r = (await api('GET', '/api/orders/report?m=' + r.months[0].m)).body;
  assert.deepEqual([r.total.profit, r.total.unknown, r.months[0].profit], [1200, 0, 1200]);
  assert.equal((await api('GET', '/api/orders/report?m=2020-01')).body.total.delivered, 0);
  await api('PUT', '/api/settings/private', { costs: { mug: null } });
  assert.deepEqual((await api('GET', '/api/settings/private')).body.costs, { naruto: 1400 });
  assert.equal((await api('GET', '/api/export/json')).body.settings.costs.naruto, 1400);
  const saved = auth; auth = '';
  assert.equal((await api('GET', '/api/orders/report')).status, 401);
  assert.equal((await api('GET', '/api/settings/private')).status, 401);
  for (const p of ['/api/products', '/api/settings']) assert.doesNotMatch(JSON.stringify((await api('GET', p)).body), /cost|1400|return_fee/);
  auth = saved;
});

test('Google : chaque page a son titre et sa propre adresse, liens suivables', async () => {
  const get = async (p) => (await fetch(base + p)).text();
  const canon = (h) => /rel="canonical" href="([^"]*)"/.exec(h)[1];
  const home = await get('/'), cat = await get('/catalogue'), ship = await get('/shipping');
  assert.deepEqual([home, cat, ship].map(canon), ['https://raystore.space/', 'https://raystore.space/catalogue', 'https://raystore.space/shipping']);
  assert.equal(new Set([home, cat, ship].map((h) => /<title>([^<]*)/.exec(h)[1])).size, 3);
  assert.match(home, /"alternateName":\["RayStore","Ray Store"\]/);
  const file = require('fs').readFileSync(require('path').join(__dirname, '../index.html'), 'utf8');
  for (const m of file.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  assert.doesNotMatch(file, /href="#\//);
  assert.doesNotMatch(require('fs').readFileSync(require('path').join(__dirname, '../assets/app.js'), 'utf8'), /["']#\/(?!admin|")/);
});
