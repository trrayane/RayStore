const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { query } = require('../db');
const { authRequired } = require('../middleware/auth');
const cd = require('../cloudinary');

const router = express.Router();

/* Cache mémoire des images stockées en base (évite une requête Postgres à
   chaque affichage). Inutile pour Cloudinary (servi par le CDN). */
const memCache = new Map();
const MEM_MAX = 120;

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|avif|gif/;
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype.toLowerCase();
    if (allowed.test(ext) && allowed.test(mime)) return cb(null, true);
    cb(new Error("Format d'image non autorisé (JPG, PNG, WebP, AVIF, GIF)"));
  }
});

function originOf(req) {
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:' + (process.env.PORT || 3000);
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0];
  return proto + '://' + host;
}

router.post('/', authRequired, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier envoyé' });
    const id = uuidv4();

    /* Conversion WebP + redimensionnement avant tout stockage (CDN ou base). */
    const prepared = await cd.prepareImage(req.file.buffer, req.file.originalname, req.file.mimetype);
    const ext = path.extname(prepared.filename).toLowerCase() || '.jpg';
    const base = path.basename(prepared.filename, ext).replace(/[^a-zA-Z0-9-_]/g, '-') || 'image';
    const buf = prepared.buffer;
    const mime = prepared.mime;

    if (cd.client && cd.ready()) {
      try {
        const result = await cd.uploadBuffer(buf, `${base}-${id.slice(0, 8)}${ext}`);
        const url = result.secure_url;
        await query(
          `INSERT INTO uploads (id, original_name, filename, mime_type, size, url, public_id, resource_type, data) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [id, req.file.originalname, `${base}${ext}`, mime, buf.length, url, result.public_id || null, 'cloudinary', null]
        );
        return res.json({ id, url, filename: `${base}${ext}`, size: buf.length, public_id: result.public_id || null, provider: 'cloudinary', format: prepared.converted ? 'webp' : ext.replace('.', '') });
      } catch (e) {
        /* Clés Cloudinary invalides ou CDN indisponible : on garde le site
           fonctionnel en retombant sur le stockage en base. */
        console.error('[cloudinary] upload échoué, repli en base :', e.message);
      }
    }

    const url = originOf(req) + '/api/upload/img/' + id;
    await query(
      `INSERT INTO uploads (id, original_name, filename, mime_type, size, url, public_id, resource_type, data) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [id, req.file.originalname, `${base}${ext}`, mime, buf.length, url, null, 'db', buf]
    );
    res.json({ id, url, filename: `${base}${ext}`, size: buf.length, public_id: null, provider: 'db', format: prepared.converted ? 'webp' : ext.replace('.', '') });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message || "Erreur lors de l'upload" });
  }
});

router.get('/img/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '');
    if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(404).json({ error: 'Introuvable' });
    /* ?v=N dans l'URL : l'image a été remplacée côté base, on contourne le cache RAM */
    const forced = req.query.v != null && String(req.query.v) !== '';
    let row = forced ? null : memCache.get(id);
    if (!row) {
      const r = await query('SELECT mime_type, size, data FROM uploads WHERE id=$1', [id]);
      if (!r.rows.length || !r.rows[0].data) return res.status(404).json({ error: 'Image introuvable' });
      row = r.rows[0];
      if (memCache.size >= MEM_MAX) {
        memCache.delete(memCache.keys().next().value);
      }
      memCache.set(id, row);
    }
    const mime = String(row.mime_type || 'image/jpeg').toLowerCase();
    if (mime.indexOf('svg') >= 0) return res.status(415).json({ error: 'Type de fichier non autorisé' });
    res.set('Content-Type', mime);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable, stale-while-revalidate=2592000');
    res.send(Buffer.from(row.data));
  } catch (err) {
    console.error('Image GET error:', err);
    res.status(500).json({ error: err.message || 'Erreur serveur' });
  }
});

router.get('/', authRequired, async (req, res) => {
  try {
    const result = await query('SELECT id, original_name, filename, mime_type, size, url, public_id, resource_type, created_at FROM uploads ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Erreur serveur' });
  }
});

/* Déplace les images stockées en base (BYTEA / data:) vers Cloudinary, et
   réécrit toutes les références (series, soon, orders). Idempotent : les lignes
   déjà migrées ne sont plus traitées. Budget limité par appel pour éviter de
   dépasser le temps d'exécution d'une fonction Vercel. */
async function migrateLegacyImages(limit) {
  if (!cd.client || !cd.ready()) {
    const err = new Error('Cloudinary non configuré (CLOUDINARY_* manquants).');
    err.status = 400;
    throw err;
  }
  const MAX = Math.min(Math.max(parseInt(limit, 10) || 40, 1), 100);
    let migrated = 0, failed = 0;
    const errors = [];

    const rows = (await query(
      "SELECT id, url, filename, mime_type, data FROM uploads WHERE resource_type='db' AND data IS NOT NULL ORDER BY created_at ASC LIMIT $1",
      [MAX]
    )).rows;

    for (const row of rows) {
      try {
        const prepared = await cd.prepareImage(Buffer.from(row.data), row.filename || ('image-' + row.id), row.mime_type);
        const result = await cd.uploadBuffer(prepared.buffer, prepared.filename);
        const newUrl = result.secure_url;
        const ext = /\.([a-z0-9]+)$/i.exec(prepared.filename);
        const filename = ext ? prepared.filename : prepared.filename + '.webp';
        await query(
          "UPDATE uploads SET url=$1, public_id=$2, filename=$3, mime_type=$4, size=$5, resource_type='cloudinary', data=NULL WHERE id=$6",
          [newUrl, result.public_id || null, filename, prepared.mime, prepared.buffer.length, row.id]
        );
        if (row.url) {
          await query('UPDATE series SET img=$1 WHERE img=$2', [newUrl, row.url]);
          await query('UPDATE series SET art=$1 WHERE art=$2', [newUrl, row.url]);
          await query('UPDATE soon SET img=$1 WHERE img=$2', [newUrl, row.url]);
          await query('UPDATE orders SET lines=replace(lines,$1,$2) WHERE lines LIKE $3', [row.url, newUrl, '%' + row.url + '%']);
        }
        migrated++;
      } catch (e) {
        failed++;
        if (errors.length < 8) errors.push(e.message || String(e));
      }
    }

    /* Base64 résiduel éventuel dans series (img / art). */
    if (migrated < MAX) {
      const b64 = (await query(
        "SELECT k, img, art FROM series WHERE img LIKE 'data:%' OR art LIKE 'data:%' LIMIT $1",
        [MAX - migrated]
      )).rows;
      for (const r of b64) {
        for (const field of ['img', 'art']) {
          const val = r[field];
          if (typeof val !== 'string' || !/^data:image\//i.test(val)) continue;
          const m = /^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i.exec(val);
          if (!m) continue;
          try {
            const prepared = await cd.prepareImage(Buffer.from(m[2], 'base64'), (r.k || 'series') + '-' + field, m[1]);
            const result = await cd.uploadBuffer(prepared.buffer, prepared.filename);
            await query('UPDATE series SET ' + field + '=$1 WHERE k=$2', [result.secure_url, r.k]);
            migrated++;
          } catch (e) {
            failed++;
            if (errors.length < 8) errors.push(e.message || String(e));
          }
        }
      }
    }

    const remUploads = Number((await query("SELECT COUNT(*) AS c FROM uploads WHERE resource_type='db' AND data IS NOT NULL")).rows[0].c) || 0;
    const remB64 = Number((await query("SELECT COUNT(*) AS c FROM series WHERE img LIKE 'data:%' OR art LIKE 'data:%'")).rows[0].c) || 0;
    const remaining = remUploads + remB64;
    const invalidKey = failed > 0 && migrated === 0 && errors.some((e) => /unknown api[_ ]?key/i.test(e));
    return {
      ok: !invalidKey,
      migrated,
      failed,
      remaining,
      done: remaining === 0,
      errors,
      hint: invalidKey ? 'Clés Cloudinary invalides : régénérez l\'API key/secret dans la console Cloudinary puis redéployez.' : undefined
    };
}

router.post('/migrate', authRequired, async (req, res) => {
  try {
    res.json(await migrateLegacyImages(req.query.limit));
  } catch (err) {
    console.error('Migration images error:', err);
    res.status(err.status || 500).json({ error: err.message || 'Erreur serveur' });
  }
});

router.delete('/:id', authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query('SELECT id, public_id, resource_type FROM uploads WHERE id=$1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Upload introuvable' });
    const row = result.rows[0];
    if (row.resource_type === 'cloudinary' && row.public_id && cd.client && cd.ready()) {
      try {
        await cd.client.uploader.destroy(row.public_id);
      } catch (e) {
        console.error('[cloudinary] destroy :', e.message);
      }
    }
    await query('DELETE FROM uploads WHERE id=$1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Erreur serveur' });
  }
});

router.migrateLegacyImages = migrateLegacyImages;
module.exports = router;
