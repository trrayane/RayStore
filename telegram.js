const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const CHAT = String(process.env.TELEGRAM_CHAT_ID || '').trim();
const PUBLIC = String(process.env.PUBLIC_URL || 'https://raystore.space').replace(/\/+$/, '');

const tgUrl = (m) => `https://api.telegram.org/bot${TOKEN}/${m}`;
const h = (s) => String(s == null ? '' : s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const fmt = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0DA';

async function call(method, payload) {
  const res = await fetch(tgUrl(method), {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000)
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* réponse non JSON */ }
  if (!res.ok || !data || data.ok !== true) {
    throw new Error(`Telegram ${method} : ${data && data.description ? data.description : 'HTTP ' + res.status}`);
  }
  return data.result;
}

/* 0550123456 -> +213550123456 : Telegram rend ce format cliquable pour appeler. */
function intlPhone(p) {
  const d = String(p || '').replace(/\D/g, '').replace(/^(00)?213/, '').replace(/^0/, '');
  return /^\d{8,9}$/.test(d) ? '213' + d : '';
}

function buildText(o) {
  const tel = intlPhone(o.phone);
  const wilaya = String(o.wilaya || '').replace(/^(\d+)\s*-\s*/, '$1 ');
  const address = [o.addr, o.com, wilaya].map((x) => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean).join(', ');
  const count = o.lines.reduce((n, l) => n + Number(l.qty), 0);
  const parts = [
    `<b>Nouvelle commande, ${fmt(o.total)}</b>`,
    h(`${wilaya.replace(/^\d+ /, '')}, ${o.shipMethod === 'home' ? 'livraison à domicile' : 'point relais (stopdesk)'}`),
    '', `<b>${h(o.name)}</b>`, tel ? '+' + tel : h(o.phone), `<code>${h(address)}</code>`,
    '', `<b>${count} article${count > 1 ? 's' : ''}</b>`
  ];
  o.lines.forEach((l) => parts.push(h(`${l.qty > 1 ? l.qty + ' × ' : ''}${l.title}, ${fmt(l.price * l.qty)}`)));
  if (o.discount) parts.push(h(`Code ${o.promo || ''}, -${fmt(o.discount)}`));
  parts.push(`Livraison, ${fmt(o.shipCost)}`);
  /* Une balise par ligne : chunkText coupe entre les lignes. */
  const notes = String(o.notes || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (notes.length) parts.push('', '<b>Note du client</b>', ...notes.map((x) => `<i>${h(x)}</i>`));
  /* Un hashtag Telegram s'arrête au premier tiret. */
  const tag = String(o.ref || '').replace(/[^A-Za-z0-9]/g, '');
  if (tag) parts.push('', '#' + tag);
  return parts.join('\n');
}

/* Telegram refuse tout le message si un bouton n'a pas une vraie adresse publique. */
const adminBtn = (text, path) => (/^https:\/\//.test(PUBLIC) ? [{ text, url: PUBLIC + path }] : []);
function orderButtons(o) {
  const tel = intlPhone(o.phone);
  const msg = `Bonjour ${o.name}, merci pour votre commande ${o.ref} sur RayStore.\n\nTotal à payer à la livraison : ${fmt(o.total)}\n\nPouvez-vous confirmer votre commande ? Répondez OUI pour confirmer.`;
  const row = (tel ? [{ text: 'Confirmer sur WhatsApp', url: `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` }] : []);
  return { inline_keyboard: [row, adminBtn('Voir les commandes', '/admin/orders')].filter((r) => r.length) };
}

/* Découpe entre deux lignes : chaque ligne ferme ses propres balises. */
function chunkText(text, max) {
  const out = [];
  let cur = '';
  for (const ln of text.split('\n')) {
    if (cur && (cur + '\n' + ln).length > max) { out.push(cur); cur = ln; } else cur = cur ? cur + '\n' + ln : ln;
  }
  if (cur) out.push(cur);
  return out;
}

/* Adresse publique de la photo d'un article ('' si aucune). Cloudinary : version compressée. */
function photoUrl(l) {
  let u = String(l.img || '').trim();
  if (/^\/?p\//.test(u)) u = PUBLIC + '/' + u.replace(/^\//, '');
  if (!/^https?:\/\//i.test(u)) return '';
  return u.includes('res.cloudinary.com/') ? u.replace('/image/upload/', '/image/upload/f_jpg,q_auto,w_1000,c_limit/') : u;
}

/* Une photo : tout dans un seul message. Sinon le texte d'abord, puis les photos en albums de 10. */
async function sendOrder(o) {
  const text = buildText(o), reply_markup = orderButtons(o);
  const pics = o.lines.map((l) => ({ url: photoUrl(l), l })).filter((p) => p.url);
  if (o.lines.length === 1 && pics.length === 1 && text.length <= 1024) {
    try {
      return await call('sendPhoto', { chat_id: CHAT, photo: pics[0].url, caption: text, parse_mode: 'HTML', reply_markup });
    } catch (e) { console.error('[telegram] photo refusée, envoi du texte seul :', e.message); pics.length = 0; }
  }
  const chunks = chunkText(text, 3900);
  for (const [i, chunk] of chunks.entries()) {
    await call('sendMessage', { chat_id: CHAT, text: chunk, parse_mode: 'HTML', disable_web_page_preview: true, ...(i === chunks.length - 1 ? { reply_markup } : {}) });
  }
  for (let i = 0; i < pics.length; i += 10) {
    const part = pics.slice(i, i + 10).map((p) => ({ type: 'photo', media: p.url, caption: `${p.l.qty} × ${p.l.title}`.slice(0, 1000) }));
    const one = (p) => call('sendPhoto', { chat_id: CHAT, photo: p.media, caption: p.caption }).catch((e) => console.error('[telegram] photo non envoyée (' + p.caption + ') :', e.message));
    if (part.length === 1) { await one(part[0]); continue; }
    /* Une seule photo invalide fait refuser l'album : on repasse alors photo par photo. */
    await call('sendMediaGroup', { chat_id: CHAT, media: part }).catch(() => Promise.all(part.map(one)));
  }
}

async function notifyNewOrder(order) {
  if (!TOKEN || !CHAT) {
    console.warn('[telegram] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID manquants dans .env — notification non envoyée');
    return false;
  }
  try {
    await sendOrder(order);
    return true;
  } catch (err) {
    console.error('[telegram] échec envoi de la commande', order.ref || '', ':', err.message);
    return false;
  }
}

async function notifyStock(a) {
  if (!TOKEN || !CHAT) {
    console.warn('[telegram] alerte stock non envoyée : TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID manquants');
    return false;
  }
  const n = Math.max(1, Number(a.stock) || 0);
  const txt = a.kind === 'oos'
    ? `<b>Rupture de stock</b>\n${h(a.name)}`
    : `<b>De retour en stock</b>\n${h(a.name)}\n${n} en stock`;
  const btns = (/^https:\/\//.test(a.url || '') ? [{ text: 'Voir le produit', url: a.url }] : []).concat(adminBtn('Gérer le stock', '/admin/products'));
  try {
    await call('sendMessage', { chat_id: CHAT, text: txt, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: btns.length ? [btns] : [] } });
    return true;
  } catch (err) {
    console.error('[telegram] alerte stock (' + a.kind + ', ' + a.name + ') :', err.message);
    return false;
  }
}

module.exports = { notifyNewOrder, notifyStock };
