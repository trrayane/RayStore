/* Messages Telegram : fetch est remplacé, rien ne part vers Telegram. */
process.env.TELEGRAM_BOT_TOKEN = 'test';
process.env.TELEGRAM_CHAT_ID = '1';
process.env.PUBLIC_URL = 'https://exemple.test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { notifyNewOrder, notifyStock } = require('../telegram');

let sent = [], refuse = () => false;
global.fetch = async (url, o) => {
  const method = url.split('/').pop(), body = JSON.parse(o.body);
  if (refuse(method, body)) return { ok: false, status: 400, json: async () => ({ ok: false, description: 'refusé' }) };
  sent.push({ method, ...body });
  return { ok: true, json: async () => ({ ok: true, result: {} }) };
};
test.beforeEach(() => { sent = []; refuse = () => false; });

const line = (x) => ({ title: 'One Piece <T1>', qty: 2, price: 1200, img: 'https://res.cloudinary.com/x/image/upload/v1/a.png', ...x });
const order = (x) => ({ ref: 'RS-1', name: 'Yacine & co', phone: '0550123456', wilaya: '16 - Alger', com: 'El Harrach', addr: 'Rue 12', notes: '', shipMethod: 'home',
  shipCost: 600, subTotal: 2400, discount: 0, promo: '', total: 3000, lines: [line()], created: '2026-12-25T10:00:00Z', ...x });

test('un article : un seul message avec photo, texte échappé et boutons', async () => {
  assert.equal(await notifyNewOrder(order()), true);
  assert.equal(sent.length, 1);
  const m = sent[0];
  assert.equal(m.method, 'sendPhoto');
  assert.match(m.photo, /f_jpg/);
  assert.equal(m.caption.replace(/[\u202f\u00a0]/g, ' '), [
    '<b>Nouvelle commande, 3 000 DA</b>', 'Alger, livraison à domicile', '',
    '<b>Yacine &amp; co</b>', '+213550123456', '<code>Rue 12, El Harrach, 16 Alger</code>', '',
    '<b>2 articles</b>', '2 × One Piece &lt;T1&gt;, 2 400 DA', 'Livraison, 600 DA', '', '#RS1'
  ].join('\n'));
  assert.match(m.reply_markup.inline_keyboard[0][0].url, /^https:\/\/wa\.me\/213550123456\?text=/);
  assert.equal(m.reply_markup.inline_keyboard[1][0].url, 'https://exemple.test/admin/orders');
});

test('photo refusée : le texte part quand même', async () => {
  refuse = (m) => m === 'sendPhoto';
  assert.equal(await notifyNewOrder(order()), true);
  assert.deepEqual(sent.map((s) => s.method), ['sendMessage']);
});

test('plusieurs articles : texte puis album, et photo par photo si l’album est refusé', async () => {
  const o = order({ lines: [line(), line({ title: 'B' }), line({ title: 'C', img: '' })] });
  await notifyNewOrder(o);
  assert.deepEqual(sent.map((s) => s.method), ['sendMessage', 'sendMediaGroup']);
  assert.equal(sent[1].media.length, 2);
  sent = []; refuse = (m) => m === 'sendMediaGroup';
  await notifyNewOrder(o);
  assert.deepEqual(sent.map((s) => s.method), ['sendMessage', 'sendPhoto', 'sendPhoto']);
});

test('très longue commande : morceaux valides, boutons sur le dernier', async () => {
  await notifyNewOrder(order({ lines: Array.from({ length: 120 }, (_, i) => line({ title: 'Produit numéro ' + i, img: '' })) }));
  assert.ok(sent.length > 1);
  sent.forEach((s, i) => {
    assert.ok(s.text.length <= 4096);
    for (const b of ['b', 'i', 'code']) assert.equal(s.text.split(`<${b}>`).length, s.text.split(`</${b}>`).length);
    assert.equal(!!s.reply_markup, i === sent.length - 1);
  });
});

test('code promo, point relais et note sur plusieurs lignes', async () => {
  await notifyNewOrder(order({ discount: 200, promo: 'RAY', shipMethod: 'desk', addr: '', notes: 'Appeler <avant>\nMerci' }));
  const c = sent[0].caption.replace(/[\u202f\u00a0]/g, ' ');
  assert.match(c, /Alger, point relais[\s\S]*<code>El Harrach, 16 Alger<\/code>[\s\S]*Code RAY, -200 DA/);
  assert.match(c, /<b>Note du client<\/b>\n<i>Appeler &lt;avant&gt;<\/i>\n<i>Merci<\/i>/);
});

test('numéro illisible : pas de bouton WhatsApp, message envoyé', async () => {
  await notifyNewOrder(order({ phone: '12' }));
  assert.equal(sent[0].reply_markup.inline_keyboard.length, 1);
});

test('alerte de stock', async () => {
  assert.equal(await notifyStock({ kind: 'oos', name: 'A & B', url: 'https://exemple.test/p/a-1' }), true);
  assert.match(sent[0].text, /Rupture de stock[\s\S]*A &amp; B/);
  assert.equal(sent[0].reply_markup.inline_keyboard[0].length, 2);
});
