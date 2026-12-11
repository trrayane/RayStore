/* Mode maintenance global.
   - Activé par défaut : tout visiteur voit la page « site en construction ».
   - MAINTENANCE_MODE=off (ou false/0/no) pour rouvrir le site.
   - MAINTENANCE_BYPASS=<secret> : accès de secours pour l'admin via
     /?bypass=<secret> ; un cookie est alors posé pour les visites suivantes. */

const crypto = require('crypto');

const COOKIE = 'rs_maint';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function enabled() {
  const v = process.env.MAINTENANCE_MODE;
  if (v == null || v === '') return true;
  return !/^(off|false|0|no|disabled)$/i.test(String(v).trim());
}

function secret() {
  return String(process.env.MAINTENANCE_BYPASS || '').trim();
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  header.split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i < 0) return;
    const k = part.slice(0, i).trim();
    if (!k) return;
    out[k] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

/* Si la requête fournit la bonne clé, on autorise l'accès et on pose un cookie. */
function grantBypass(req, res) {
  const s = secret();
  if (!s) return false;
  let key = '';
  try { key = new URL(req.originalUrl || req.url, 'http://x').searchParams.get('bypass') || ''; } catch (e) { key = ''; }
  if (key && same(key, s)) {
    res.setHeader('Set-Cookie',
      COOKIE + '=' + encodeURIComponent(s) + '; Path=/; Max-Age=' + COOKIE_MAX_AGE + '; HttpOnly; Secure; SameSite=Lax');
    return true;
  }
  const c = parseCookies(req.headers.cookie)[COOKIE];
  return Boolean(c && same(c, s));
}

function page() {
  return `<!doctype html>
<html lang="fr" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#f5efeb">
<title>RayStore — Site en construction</title>
<style>
  :root{
    --bg:#f5efeb; --surface:#ffffff; --line:#e3ded9; --ink:#1a1a1a; --muted:#6b6b6b;
    --lime:#bef264; --shadow:0 28px 70px rgba(0,0,0,.16);
  }
  *{box-sizing:border-box}
  html,body{height:100%}
  body{
    margin:0; min-height:100%;
    display:grid; place-items:center;
    padding:clamp(16px,5vw,48px);
    background:
      radial-gradient(60% 50% at 50% 0%, #fffaf6 0%, rgba(255,250,246,0) 60%),
      radial-gradient(40% 40% at 85% 100%, rgba(190,242,100,.28) 0%, rgba(190,242,100,0) 70%),
      var(--bg);
    color:var(--ink);
    font-family:"Manrope",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    -webkit-font-smoothing:antialiased;
  }
  .card{
    position:relative; width:min(620px,100%);
    background:var(--surface);
    border:1px solid var(--line);
    border-radius:28px;
    padding:clamp(28px,5vw,56px);
    box-shadow:var(--shadow);
    text-align:center;
    overflow:hidden;
  }
  .card::before{
    content:""; position:absolute; inset-inline:0; top:0; height:8px;
    background:repeating-linear-gradient(135deg,var(--ink) 0 18px,var(--lime) 18px 36px);
  }
  .brand{
    display:inline-flex; align-items:center; gap:10px;
    margin-bottom:clamp(24px,4vw,36px);
    font-weight:800; font-size:22px; letter-spacing:-.02em;
  }
  .brand svg{width:34px; height:34px}
  .badge{
    display:inline-flex; align-items:center; gap:8px;
    font-size:12px; font-weight:800; letter-spacing:.12em; text-transform:uppercase;
    color:var(--ink); background:var(--lime);
    padding:7px 14px; border-radius:999px;
    margin-bottom:18px;
  }
  .badge .dot{width:7px;height:7px;border-radius:50%;background:var(--ink);animation:pulse 1.6s ease-in-out infinite}
  h1{
    margin:0;
    font-size:clamp(28px,7vw,46px); line-height:1.05; letter-spacing:-.03em; font-weight:800;
  }
  .en{
    margin:6px 0 0;
    font-size:clamp(14px,3vw,17px); font-weight:700; letter-spacing:.18em; text-transform:uppercase;
    color:var(--muted);
  }
  .lead{
    margin:22px auto 0; max-width:42ch;
    font-size:clamp(15px,2.4vw,17px); line-height:1.65; color:var(--muted);
  }
  .bar{
    position:relative; height:10px; margin:clamp(26px,4vw,34px) auto 0; max-width:320px;
    background:#ece7e2; border-radius:999px; overflow:hidden;
  }
  .bar span{
    position:absolute; top:0; bottom:0; width:40%; border-radius:999px;
    background:linear-gradient(90deg,var(--ink),#3a3a3a);
    animation:slide 1.8s cubic-bezier(.4,0,.2,1) infinite;
  }
  .foot{margin:20px 0 0; font-size:13px; color:var(--muted)}
  @keyframes slide{0%{left:-40%}100%{left:100%}}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
  @media (prefers-reduced-motion:reduce){
    .bar span{animation:none;left:30%}
    .badge .dot{animation:none}
  }
</style>
</head>
<body>
  <main class="card">
    <div class="brand">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9h16M4 15h16M6 4l-2 5M18 4l2 5M6 20l-2-5M18 20l2-5"/>
      </svg>
      <span>raystore</span>
    </div>
    <div class="badge"><span class="dot"></span>Bientôt de retour</div>
    <h1>Site en construction</h1>
    <p class="en">Under construction</p>
    <p class="lead">Nous préparons quelque chose de nouveau. Le site rouvrira très bientôt — merci de votre patience.</p>
    <div class="bar"><span></span></div>
    <p class="foot">Revenez dans quelques jours.</p>
  </main>
</body>
</html>`;
}

module.exports = { enabled, grantBypass, page };
