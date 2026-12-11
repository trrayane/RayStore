const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const CHAT = String(process.env.TELEGRAM_CHAT_ID || '').trim();
const PUBLIC = String(process.env.PUBLIC_URL || '').replace(/\/+$/, '');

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

function fmtDate(d) {
  const x = d ? new Date(d) : new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${p(x.getDate())}/${p(x.getMonth() + 1)}/${x.getFullYear()} ${p(x.getHours())}:${p(x.getMinutes())}`;
}

function buildText(o) {
  const shipLabel = o.shipMethod === 'home' ? 'Livraison \u00e0 domicile' : 'Point relais (stopdesk)';
  const parts = [];
  parts.push(`\ud83d\uded2 <b>NOUVELLE COMMANDE</b> \u2014 <b>${h(o.ref)}</b>`);
  parts.push(`<i>${fmtDate(o.created)}</i>`);
  parts.push('');
  parts.push(`\ud83d\udc64 <b>Client</b> : ${h(o.name)}`);
  parts.push(`\ud83d\udcde <b>T\u00e9l\u00e9phone</b> : ${h(o.phone)}`);
  parts.push(`\ud83d\udccd <b>Wilaya</b> : ${h(o.wilaya)}`);
  if (o.com) parts.push(`\ud83c\udfda <b>Commune</b> : ${h(o.com)}`);
  if (o.addr) parts.push(`\ud83c\udfe0 <b>Adresse</b> : ${h(o.addr)}`);
  parts.push(`\ud83d\ude9a <b>Livraison</b> : ${shipLabel} \u2014 ${fmt(o.shipCost)}`);
  if (o.notes) parts.push(`\ud83d\udcdd <b>Note client</b> : ${h(o.notes)}`);
  parts.push('');
  parts.push(`\ud83d\udce6 <b>ARTICLES</b> (${o.lines.length})`);
  o.lines.forEach((l, i) => {
    parts.push(`${i + 1}. ${h(l.title)}`);
    parts.push(`   ${l.qty} \u00d7 ${fmt(l.price)} = <b>${fmt(l.price * l.qty)}</b>`);
  });
  parts.push('');
  parts.push(`\u2796 Sous-total : ${fmt(o.subTotal)}`);
  if (o.discount) parts.push(`\ud83c\udff7\ufe0f Code ${o.promo || ''} : -${fmt(o.discount)}`);
  parts.push(`\ud83d\ude9a Livraison : ${fmt(o.shipCost)}`);
  parts.push(`\ud83d\udcb0 <b>TOTAL : ${fmt(o.total)}</b>`);
  return parts.join('\n');
}

function chunkText(text, max) {
  const lines = text.split('\n'), out = [];
  let cur = '';
  for (const ln of lines) {
    if ((cur + '\n' + ln).length > max && cur) { out.push(cur); cur = ln; }
    else cur = cur ? cur + '\n' + ln : ln;
  }
  if (cur) out.push(cur);
  return out;
}

async function sendPhoto(l) {
  const raw = `${l.title} \u00d7${l.qty} \u2014 ${fmt(l.price * l.qty)}`.slice(0, 900);
  const caption = h(raw);
  let bytes = null, mime = '', ext = 'jpg', url = '';
  const dm = /^data:image\/([a-z+.-]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(String(l.img || ''));
  if (dm) {
    bytes = Buffer.from(dm[2].replace(/\s+/g, ''), 'base64');
    mime = 'image/' + dm[1];
    ext = (dm[1] === 'jpeg' ? 'jpg' : dm[1] === 'svg+xml' ? 'svg' : dm[1]).replace(/[^a-z0-9]/gi, '') || 'png';
  } else {
    let u = String(l.img || '').trim();
    if (u && !/^https?:\/\//i.test(u)) {
      if (u[0] === '/') u = PUBLIC + u;
      else if (/^p\//.test(u)) u = PUBLIC + '/' + u;
    }
    if (!/^https?:\/\//i.test(u)) return;
    /* Image Cloudinary : on envoie une version compressée (format + qualité auto). */
    if (u.indexOf('res.cloudinary.com/') >= 0 && u.indexOf('/image/upload/') >= 0) {
      const p = u.split('/image/upload/');
      if (p.length === 2) u = p[0] + '/image/upload/f_auto,q_auto,w_800,c_limit/' + p[1];
    }
    // Direct URL: Telegram uploads the image itself (no second round trip on our side)
    url = u;
  }
  const fd = new FormData();
  fd.append('chat_id', CHAT);
  fd.append('caption', caption);
  fd.append('parse_mode', 'HTML');
  if (url) {
    fd.append('photo', url);
  } else {
    if (!bytes || !bytes.length || bytes.length > 10 * 1024 * 1024) return;
    fd.append('photo', new Blob([bytes], { type: mime || 'image/jpeg' }), `produit.${ext}`);
  }
  const res = await fetch(tgUrl('sendPhoto'), { method: 'POST', body: fd, signal: AbortSignal.timeout(20000) });
  let data = null;
  try { data = await res.json(); } catch (e) { /* ignored */ }
  if (!res.ok || !data || data.ok !== true) {
    throw new Error(`Telegram sendPhoto : ${data && data.description ? data.description : 'HTTP ' + res.status}`);
  }
  console.log('[telegram] photo envoy\u00e9e : ' + l.title);
}

async function notifyNewOrder(order) {
  if (!TOKEN || !CHAT) {
    console.warn('[telegram] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID manquants dans .env — notification non envoyée');
    return false;
  }
  try {
    for (const chunk of chunkText(buildText(order), 3900)) {
      await call('sendMessage', { chat_id: CHAT, text: chunk, parse_mode: 'HTML', disable_web_page_preview: true });
    }
    const lines = (order.lines || []).filter((l) => l.img);
    await Promise.all(lines.map((l) => sendPhoto(l).catch((e) => { console.error('[telegram] photo non envoy\u00e9e (' + l.title + ') :', e.message); })));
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
  const link = a.url || '';
  const txt = a.kind === 'oos'
    ? `\ud83d\udd34 <b>\u00c9PUIS\u00c9</b> \u2014 ${h(a.name)}\nAucun exemplaire en stock.${link ? `\n\ud83d\udd17 ${h(link)}` : ''}`
    : `\ud83d\udfe2 <b>R\u00c9ASSORT</b> \u2014 ${h(a.name)}\n${Math.max(1, Number(a.stock) || 0)} exemplaire(s) en stock.${link ? `\n\ud83d\udd17 ${h(link)}` : ''}`;
  try {
    await call('sendMessage', { chat_id: CHAT, text: txt, parse_mode: 'HTML', disable_web_page_preview: true });
    return true;
  } catch (err) {
    console.error('[telegram] alerte stock (' + a.kind + ', ' + a.name + ') :', err.message);
    return false;
  }
}

module.exports = { notifyNewOrder, notifyStock };
