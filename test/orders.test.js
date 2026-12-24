/* Tests commandes et stock sur une base Postgres en mémoire (PGlite).
   Toutes les clés externes sont vidées AVANT de charger le serveur : ni la vraie
   base, ni Telegram, ni un transporteur ne peuvent être touchés. */
for (const k of Object.keys(process.env)) if (/^(TELEGRAM|CLOUDINARY|YALIDINE|ZREXPRESS|ANDERSON|UPSTASH|KV_|TURNSTILE|POSTGRES|DATABASE)/.test(k)) delete process.env[k];
for (const k of ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET',
  'YALIDINE_API_ID', 'YALIDINE_API_TOKEN', 'ZREXPRESS_API_KEY', 'ZREXPRESS_TENANT_ID', 'ANDERSON_API_TOKEN',
  'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_URL', 'KV_REST_API_TOKEN',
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
const jwt = require('jsonwebtoken');
const app = require('../server');
const { ready, query } = require('../db');
const { trackingToStatus, eventKind } = require('../routes/orders');

let base, server, ip = 0;
const auth = 'Bearer ' + jwt.sign({ role: 'admin' }, 'test-secret');
async function api(method, path, body) {
  const r = await fetch(base + path, {
    method, body: body && JSON.stringify(body),
    headers: { 'content-type': 'application/json', authorization: auth, 'x-forwarded-for': '10.0.0.' + (++ip) }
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
