const { ready, query } = require('./db');
const uploadRoutes = require('./routes/upload');

let running = false;
let finished = false;

/* Migre automatiquement les éventuelles images encore stockées en base
   (BYTEA / data:) vers Cloudinary, par lots, en arrière-plan. Ne bloque
   jamais le démarrage et s'arrête dès que plus rien ne reste. */
async function autoMigrate() {
  if (running || finished) return;
  running = true;
  try {
    await ready();
    const chk = await query(
      "SELECT (SELECT COUNT(*) FROM uploads WHERE resource_type='db' AND data IS NOT NULL) + (SELECT COUNT(*) FROM series WHERE img LIKE 'data:%' OR art LIKE 'data:%') AS c"
    );
    if (Number(chk.rows[0].c) === 0) { finished = true; return; }
    for (let i = 0; i < 50; i++) {
      const r = await uploadRoutes.migrateLegacyImages(40);
      if (r.migrated || r.failed) {
        console.log('[auto-migrate] ' + r.migrated + ' migrée(s), ' + r.remaining + ' restante(s)');
      }
      if (r.remaining === 0) { finished = true; break; }
      if (r.failed) break;
    }
  } catch (e) {
    console.error('[auto-migrate]', e.message);
  } finally {
    running = false;
  }
}

module.exports = { autoMigrate };
