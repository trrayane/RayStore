/* Intégration Cloudinary partagée (upload CDN + suppression).
   Activée uniquement si les 3 variables d'environnement sont présentes ;
   sinon les routes retombent sur le stockage historique en base. */
let client = null;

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
  const base = String(name || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .slice(0, 80);
  return base || undefined;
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
  uploadBuffer,
  get client() {
    return client;
  }
};
