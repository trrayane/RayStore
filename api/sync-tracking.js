/* Tâche planifiée (Vercel Schedules, toutes les heures) : vérifie le suivi des colis
   en cours et passe les commandes en Expédiée, Livrée ou Retournée. Privée : seul
   le planificateur de Vercel peut l'appeler. */
const { handleSchedule } = require('@vercel/schedules');
const { ready } = require('../db');
const { syncTracking } = require('../routes/orders');

module.exports.POST = handleSchedule(async () => {
  await ready();
  const r = await syncTracking(80);
  console.log('[suivi auto]', JSON.stringify(r));
});
