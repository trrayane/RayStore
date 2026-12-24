const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productsRoutes = require('./routes/products');
const soonRoutes = require('./routes/soon');
const heroRoutes = require('./routes/hero');
const settingsRoutes = require('./routes/settings');
const ordersRoutes = require('./routes/orders');
const uploadRoutes = require('./routes/upload');
const exportRoutes = require('./routes/export');
const stockRoutes = require('./routes/stock');
const { rateLimit } = require('./middleware/ratelimit');
const { ready: dbReady, query } = require('./db');
const { autoMigrate } = require('./auto_migrate');
const maintenance = require('./maintenance');

/* Une erreur asynchrone non rattrapée (ex : base momentanément injoignable)
   ne doit pas arrêter tout le serveur. */
process.on('unhandledRejection', (e) => console.error('[unhandled]', e && e.message));
const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
/* Les pages et les API doivent toujours refléter l'état réel du serveur :
   jamais de HTML/JSON périmé en cache (navigateur, proxy, CDN). */
const NO_CACHE = { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0', 'Pragma': 'no-cache', 'Expires': '0' };

const ALLOWED_ORIGINS = [
  'https://raystore.space',
  'https://www.raystore.space',
  'https://raystore-black.vercel.app',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173'
];
if (process.env.PUBLIC_URL) {
  try { ALLOWED_ORIGINS.push(new URL(process.env.PUBLIC_URL).origin); } catch (e) {}
}
app.use(cors({
  origin(origin, cb) {
    if (!origin || ALLOWED_ORIGINS.indexOf(origin) >= 0) return cb(null, true);
    return cb(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* Mode maintenance : par défaut, tout le site est bloqué et affiche une page
   « site en construction ». MAINTENANCE_MODE=off pour rouvrir le site. */
app.use((req, res, next) => {
  if (!maintenance.enabled()) return next();
  if (maintenance.grantBypass(req, res)) return next();
  res.set(NO_CACHE).set('Retry-After', '3600');
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return res.status(503).json({ error: 'Site en construction' });
  }
  return res.status(503).type('html').send(maintenance.page());
});

app.use('/api', (req, res, next) => { res.set(NO_CACHE); next(); });

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', rateLimit({ windowMs: 10 * 60 * 1000, max: 8, scale: 'auth' }), authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/soon', soonRoutes);
app.use('/api/hero', heroRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/stock', stockRoutes);

app.get('/api/health', async (req, res) => {
  try {
    await dbReady();
    await query('SELECT 1');
    res.json({ ok: true, db: 'up', ts: Date.now() });
  } catch (e) {
    res.status(503).json({ ok: false, db: 'down', error: 'Base de données indisponible', ts: Date.now() });
  }
});

/* Seuls les fichiers publics sont exposés : plus aucun code source
   (server.js, db.js, routes/, .env…) ne peut être téléchargé. */
app.use('/p', express.static(path.join(__dirname, 'p'), { maxAge: '7d' }));
/* CSS/JS applicatifs : mis en cache une heure puis revalidés (ETag).
   Un délai court évite de servir une version périmée après un déploiement,
   tout en évitant de re-télécharger les fichiers à chaque visite. */
app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  maxAge: '1h',
  fallthrough: true
}));
app.get('/logo.png', (req, res) => res.sendFile(path.join(__dirname, 'logo.png')));
app.get('/favicon.png', (req, res) => res.sendFile(path.join(__dirname, 'favicon.png')));
app.get('/robots.txt', (req, res) => res.sendFile(path.join(__dirname, 'robots.txt')));

/* PWA : manifeste et service worker servis depuis la racine. */
app.get('/manifest.webmanifest', (req, res) => {
  res.set('Cache-Control', 'public, max-age=3600');
  res.type('application/manifest+json');
  res.sendFile(path.join(__dirname, 'manifest.webmanifest'));
});
app.get('/sw.js', (req, res) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Service-Worker-Allowed', '/');
  res.type('application/javascript');
  res.sendFile(path.join(__dirname, 'sw.js'));
});

const PUBLIC = process.env.PUBLIC_URL || 'https://raystore.space';
const OG_IMG = PUBLIC + '/p/og-banner.png?v=8';
const DEFAULT_SEO = {
  title: 'raystore | Manga, figurines et goodies en Algérie',
  desc: 'raystore, la boutique en ligne de mangas, manhwas, novels, figurines et goodies en Algérie. Paiement à la livraison dans les 69 wilayas.',
  url: PUBLIC + '/',
  img: OG_IMG,
  ld: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'raystore', alternateName: ['RayStore', 'Ray Store'], url: PUBLIC + '/' },
    { '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'raystore', alternateName: ['RayStore', 'Ray Store'], url: PUBLIC + '/', logo: PUBLIC + '/p/icons/icon-512.png', image: PUBLIC + '/p/raystore-mascotte.png',
      description: 'raystore, la boutique en ligne de mangas, manhwas, novels, figurines et goodies en Algérie. Paiement à la livraison dans les 69 wilayas.',
      areaServed: 'DZ', sameAs: ['https://www.instagram.com/ray.store.dz'] }
  ]
};
let seoCache = null, seoCacheMtime = 0;

/* Relit index.html si le fichier a changé : une mise à jour du site est servie
   immédiatement, sans redémarrer le serveur ni garder l'ancienne version. */
function readIndexHtml() {
  const file = path.join(__dirname, 'index.html');
  try {
    const st = fs.statSync(file);
    if (!seoCache || st.mtimeMs !== seoCacheMtime) {
      seoCache = fs.readFileSync(file, 'utf8');
      seoCacheMtime = st.mtimeMs;
    }
  } catch (e) {
    if (!seoCache) seoCache = fs.readFileSync(file, 'utf8');
  }
  return seoCache;
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function seoBlock(o) {
  const p = [];
  p.push('<meta name="description" content="' + esc(o.desc) + '">');
  p.push('<meta name="robots" content="' + (o.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large') + '">');
  p.push('<meta property="og:site_name" content="raystore">');
  p.push('<meta property="og:locale" content="fr_FR">');
  p.push('<meta property="og:type" content="' + (o.type || 'website') + '">');
  p.push('<meta property="og:title" content="' + esc(o.title) + '">');
  p.push('<meta property="og:description" content="' + esc(o.desc) + '">');
  p.push('<meta property="og:url" content="' + esc(o.url) + '">');
  if (o.img) {
    p.push('<meta property="og:image" content="' + esc(o.img) + '">');
    p.push('<meta property="og:image:alt" content="' + esc(o.title) + '">');
    /* Les dimensions 1200x630 ne valent que pour la bannière par défaut ;
       les couvertures produit ont des formats variables. */
    if (/og-banner/.test(o.img)) {
      p.push('<meta property="og:image:width" content="1200">');
      p.push('<meta property="og:image:height" content="630">');
    }
  }
  p.push('<meta name="twitter:card" content="' + (o.img ? 'summary_large_image' : 'summary') + '">');
  p.push('<meta name="twitter:title" content="' + esc(o.title) + '">');
  p.push('<meta name="twitter:description" content="' + esc(o.desc) + '">');
  if (o.img) {
    p.push('<meta name="twitter:image" content="' + esc(o.img) + '">');
    p.push('<meta name="twitter:image:alt" content="' + esc(o.title) + '">');
  }
  p.push('<link rel="canonical" href="' + esc(o.url) + '">');
  const lds = (Array.isArray(o.ld) ? o.ld : (o.ld ? [o.ld] : [])).flat();
  lds.forEach((x) => p.push('<script type="application/ld+json">' + JSON.stringify(x).replace(/</g, '\\u003c') + '</script>'));
  return '<!--SEO-START-->\n' + p.join('\n') + '\n<!--SEO-END-->';
}

const TYPE_LABEL = {
  manga: 'Manga', manhwa: 'Manhwa', novel: 'Roman',
  figurine: 'Figurine', poster: 'Affiche', apparel: 'Vêtement', accessory: 'Accessoire',
  cards: 'Cartes', deco: 'Décoration', plush: 'Peluche', mug: 'Mug', sticker: 'Sticker',
  jewelry: 'Bijou', stationery: 'Papeterie', bag: 'Sac', phonecase: 'Coque de téléphone'
};

function breadcrumbLd(steps) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.name,
      item: s.item
    }))
  };
}

async function buildSeo(req) {
  const url = PUBLIC + req.path + (req.search || '');
  const m = /^\/p\/([^/]+)$/.exec(req.path);
  if (m) {
    const id = decodeURIComponent(m[1]);
    const dash = id.lastIndexOf('-');
    const k = dash > 0 ? id.slice(0, dash) : id;
    const vol = dash > 0 ? parseInt(id.slice(dash + 1), 10) : 0;
    const r = await query(
      'SELECT k,name,type,lang,author,description,img,stock,price,used,label FROM series WHERE k=$1 AND active=TRUE',
      [k]
    );
    if (r.rows.length) {
      const s = r.rows[0];
      const base = ordersRoutes.lineTitle(s, vol); // même titre que dans les commandes
      const st = Math.max(0, Number(s.stock) || 0);
      const price = (Number(s.price) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      const syn = String(s.description || '').replace(/\s+/g, ' ').trim();
      const desc = (syn ? syn + ' ' : '') + 'Prix : ' + price + ' DA · ' +
        (st > 0 ? 'En stock (' + st + ' exemplaires)' : 'Épuisé') +
        '. Paiement à la livraison en Algérie, livraison rapide.';
      let img = String(s.img || '');
      if (img.charAt(0) === '/') img = PUBLIC + img;
      if (!/^https?:\/\//.test(img)) img = '';
      const ld = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: base,
        sku: id,
        url: url,
        description: desc,
        brand: { '@type': 'Organization', name: 'raystore' },
        offers: {
          '@type': 'Offer',
          price: Number(s.price) || 0,
          priceCurrency: 'DZD',
          itemCondition: s.used ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
          availability: st > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          seller: { '@type': 'Organization', name: 'raystore' },
          url: url
        }
      };
      if (img) ld.image = [img];
      if (s.author) ld.author = { '@type': 'Person', name: s.author };
      const bc = breadcrumbLd([
        { name: 'raystore', item: PUBLIC + '/' },
        { name: 'Catalogue', item: PUBLIC + '/catalogue' },
        { name: TYPE_LABEL[s.type] || 'Catalogue', item: PUBLIC + '/catalogue?type=' + s.type },
        { name: base, item: url }
      ]);
      return { title: base.replace(/\s*—\s*/g, ' ') + ' | raystore', desc: desc, url: url, img: img, ld: [ld, bc], type: 'product' };
    }
    return { notFound: true };
  }
  if (req.path === '/admin' || req.path.indexOf('/admin/') === 0) {
    return { title: 'Admin | raystore', desc: 'Administration raystore', url: url, noindex: true };
  }
  if (req.path === '/catalogue') {
    return Object.assign({}, DEFAULT_SEO, {
      title: 'Catalogue manga et goodies | raystore',
      desc: 'Tous les mangas, manhwas, novels, figurines et goodies disponibles chez raystore. Paiement à la livraison partout en Algérie.',
      url: url, img: '',
      ld: [DEFAULT_SEO.ld, breadcrumbLd([
        { name: 'raystore', item: PUBLIC + '/' },
        { name: 'Catalogue', item: url }
      ])]
    });
  }
  if (req.path === '/shipping') {
    return Object.assign({}, DEFAULT_SEO, { title: 'Livraison et paiement en Algérie | raystore', desc: 'Tarifs et délais de livraison raystore dans les 69 wilayas, à domicile ou en point relais. Tu paies à la réception.', url: url });
  }
  if (req.path === '/cart' || req.path === '/checkout' || req.path === '/favorites') {
    const label = req.path === '/cart' ? 'Panier' : req.path === '/checkout' ? 'Commander' : 'Favoris';
    return Object.assign({}, DEFAULT_SEO, {
      title: label + ' | raystore',
      url: url, img: '', noindex: true
    });
  }
  return DEFAULT_SEO;
}

function xmlEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

app.get('/sitemap.xml', async (req, res, next) => {
  try {
    const r = await query('SELECT k, vols, updated_at FROM series WHERE active=TRUE ORDER BY sort_order DESC, k ASC');
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: PUBLIC + '/', lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: PUBLIC + '/catalogue', lastmod: today, changefreq: 'daily', priority: '0.9' },
      { loc: PUBLIC + '/shipping', lastmod: today, changefreq: 'monthly', priority: '0.5' }
    ];
    r.rows.forEach((s) => {
      let vols = [];
      try { vols = JSON.parse(s.vols || '[]'); } catch (e) { vols = []; }
      if (!Array.isArray(vols) || !vols.length) vols = [1];
      const last = s.updated_at ? new Date(s.updated_at).toISOString().slice(0, 10) : today;
      vols.forEach((v) => {
        const n = Number(v);
        if (!n || n < 1) return;
        urls.push({ loc: PUBLIC + '/p/' + s.k + '-' + n, lastmod: last, changefreq: 'weekly', priority: '0.8' });
      });
    });
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + urls.map((u) => '  <url><loc>' + xmlEsc(u.loc) + '</loc><lastmod>' + u.lastmod + '</lastmod><changefreq>' + u.changefreq + '</changefreq><priority>' + u.priority + '</priority></url>').join('\n')
      + '\n</urlset>\n';
    res.set('Cache-Control', 'public, max-age=3600').type('application/xml').send(xml);
  } catch (e) {
    console.error('[sitemap]', e.message);
    next();
  }
});

const SPA_PATHS = new Set(['/', '/catalogue', '/cart', '/checkout', '/favorites', '/shipping']);
const ADMIN_PATHS = new Set([
  '/admin', '/admin/products', '/admin/new', '/admin/new/book', '/admin/new/goods',
  '/admin/coupons', '/admin/soon', '/admin/orders', '/admin/clients', '/admin/stats', '/admin/settings'
]);

function isKnownSpaPath(p) {
  const clean = p.length > 1 ? p.replace(/\/+$/, '') : p;
  if (SPA_PATHS.has(clean) || ADMIN_PATHS.has(clean)) return true;
  if (clean.indexOf('/admin/edit/') === 0 && clean.length > '/admin/edit/'.length) return true;
  return false;
}

function notFoundSeo(req) {
  return {
    title: 'Page introuvable | raystore',
    desc: "La page demandée n'existe pas ou n'est plus disponible.",
    url: PUBLIC + req.path,
    img: '',
    noindex: true
  };
}

app.get('*', async (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  const isProduct = /^\/p\/[^/]+\/?$/.test(req.path);
  const known = isProduct || isKnownSpaPath(req.path);
  let seo = known ? DEFAULT_SEO : notFoundSeo(req);
  let status = known ? 200 : 404;
  try {
    const built = await buildSeo(req);
    if ((built && built.notFound) || !known) {
      seo = notFoundSeo(req);
      status = 404;
    } else {
      seo = built;
      status = 200;
    }
  } catch (e) {
    console.error('[seo]', e.message);
    /* Base momentanément indisponible : on sert la coquille SPA pour les
       routes connues (le client réessaiera ses appels API), et un 404 franc
       pour une URL inconnue. */
    if (!known) {
      seo = notFoundSeo(req);
      status = 404;
    }
  }
  try {
    const html = readIndexHtml()
      .replace(/<!--SEO-START-->[\s\S]*?<!--SEO-END-->/, () => seoBlock(seo))
      .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(seo.title) + '</title>');
    res.status(status).type('html').set(NO_CACHE).send(html);
  } catch (e) {
    console.error('[seo]', e.message);
    res.set(NO_CACHE);
    try {
      res.type('html').send(readIndexHtml());
    } catch (e2) {
      next();
    }
  }
});

app.use((err, req, res, next) => {
  /* On journalise le détail côté serveur, mais on ne l'expose jamais au client. */
  console.error('[erreur]', err && (err.stack || err.message || err));
  if (res.headersSent) return next(err);
  const status = err && err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status === 500 ? 'Erreur serveur' : (err.message || 'Requête invalide') });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Raystore backend lancé sur http://localhost:${PORT}`);
    dbReady().then(() => autoMigrate()).catch(() => {});
  });
}

module.exports = app;
