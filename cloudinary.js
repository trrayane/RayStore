/* Intégration Cloudinary partagée (upload CDN + suppression).
   Activée uniquement si les 3 variables d'environnement sont présentes ;
   sinon les routes retombent sur le stockage historique en base. */
let client = null;
let sharpLib = null;

function loadSharp() {
  if (sharpLib === null) {
    try {
      sharpLib = require('sharp');
    } catch (e) {
      sharpLib = false;
      console.error('[sharp] module indisponible :', e.message);
    }
  }
  return sharpLib || null;
}

function ready() {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

if (ready()) {
  try {
    client = require('cloudinary').v2;
    client.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });
  } catch (e) {
    console.error('[cloudinary] module indisponible :', e.message);
    client = null;
  }
}

function sanitizeId(name) {
  const clean = String(name || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!clean) return undefined;
  /* Suffixe court mais stable : évite que deux noms longs tronqués
     retombent sur le même public_id (Cloudinary renverrait l'ancien média). */
  let h = 0;
  for (let i = 0; i < clean.length; i++) h = (h * 31 + clean.charCodeAt(i)) >>> 0;
  return clean.slice(0, 64) + '-' + h.toString(36).slice(0, 8);
}

/* Convertit une image en WebP (et la redimensionne) AVANT stockage.
   Les GIF/SVG/WebP et images animées sont laissés tels quels.
   En cas d'échec (module absent, format illisible) on renvoie l'original :
   l'upload ne doit jamais être bloqué par la conversion. */
const KEEP_FORMATS = new Set(['gif', 'svg', 'webp']);

async function prepareImage(buffer, filename, mime) {
  const safeName = String(filename || 'image');
  const base = safeName.replace(/\.[^.]+$/, '') || 'image';
  const fallback = { buffer, filename: safeName, mime: mime || 'image/jpeg', converted: false };
  if (!buffer || !buffer.length) return fallback;
  const sharp = loadSharp();
  if (!sharp) return fallback;
  try {
    const img = sharp(buffer, { failOn: 'none' });
    const meta = await img.metadata();
    if (!meta || !meta.format) return fallback;
    if (KEEP_FORMATS.has(String(meta.format).toLowerCase())) return fallback;
    if (Number(meta.pages) > 1) return fallback;
    let pipe = sharp(buffer, { failOn: 'none' }).rotate();
    if (meta.width && meta.width > 1600) {
      pipe = pipe.resize({ width: 1600, withoutEnlargement: true });
    }
    const out = await pipe.webp({ quality: 82, effort: 4 }).toBuffer();
    if (!out || !out.length) return fallback;
    return { buffer: out, filename: base + '.webp', mime: 'image/webp', converted: true };
  } catch (e) {
    console.error('[sharp] conversion WebP échouée :', e.message);
    return fallback;
  }
}

function uploadBuffer(buffer, filename, opts) {
  if (!client) return Promise.reject(new Error('Cloudinary non configuré'));
  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      Object.assign(
        {
          folder: 'raystore',
          resource_type: 'image',
          public_id: sanitizeId(filename),
          unique_filename: true,
          overwrite: false
        },
        opts || {}
      ),
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
}

module.exports = {
  ready,
  prepareImage,
  uploadBuffer,
  get client() {
    return client;
  }
};
