const { query, getSettings, safeParse } = require('./db');

/* Prix d'achat { clé série: DA } : gardés dans settings, jamais dans les API publiques. */
const num = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Math.max(0, Math.round(Number(v))));
function cleanCosts(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const out = {};
  for (const [k, v] of Object.entries(o).slice(0, 5000)) if (k) out[k.slice(0, 120)] = num(v);
  return out;
}
async function getCosts(db) {
  const r = await (db || { query }).query("SELECT value FROM settings WHERE key='costs'", []);
  return safeParse(r.rows[0] && r.rows[0].value, {}) || {};
}
/* Fusion faite par Postgres : deux saisies simultanées ne s'effacent pas. null retire le prix. */
async function mergeCosts(patch) {
  await query(`INSERT INTO settings (key, value) VALUES ('costs', jsonb_strip_nulls($1::jsonb)::text)
    ON CONFLICT (key) DO UPDATE SET value = jsonb_strip_nulls(settings.value::jsonb || $1::jsonb)::text`, [JSON.stringify(patch)]);
}

/* Bénéfice d'une commande livrée = articles − remise − prix d'achat (la livraison est payée par le
   client et va au transporteur). Une commande retournée coûte les frais de retour ; le reste ne compte pas.
   Un article sans prix d'achat est signalé, jamais compté comme 100 % de bénéfice. */
function buildReport(rows, costs, fee, month) {
  const zero = () => ({ delivered: 0, returned: 0, sales: 0, cost: 0, fees: 0, profit: 0, unknown: 0 });
  const total = Object.assign(zero(), { pending: 0 }), months = {}, products = {}, wilayas = {};
  for (const o of rows) {
    const inMonth = !month || o.m === month;
    const ok = o.status === 'delivered', back = o.status === 'returned';
    if (inMonth && (o.status === 'confirmed' || o.status === 'shipped')) total.pending++;
    if (!ok && !back) continue;
    const mo = (months[o.m] = months[o.m] || Object.assign({ m: o.m }, zero()));
    const code = Number((/^\s*(\d{1,2})/.exec(o.wilaya || '') || [])[1]) || 0;
    const lists = [mo];
    if (inMonth) lists.push(total, (wilayas[code] = wilayas[code] || Object.assign({ w: code }, zero())));
    lists.forEach((x) => { x[ok ? 'delivered' : 'returned']++; });
    if (back) lists.forEach((x) => { x.fees += fee; x.profit -= fee; });
    const lines = safeParse(o.lines, []) || [];
    const gross = lines.reduce((a, l) => a + (Number(l.price) || 0) * (Number(l.qty) || 0), 0);
    for (const l of lines) {
      const qty = Number(l.qty) || 0, value = (Number(l.price) || 0) * qty;
      const id = String(l.id || ''), k = String(l.k || id.slice(0, id.lastIndexOf('-')) || l.title || '?');
      const part = gross ? value / gross : 1 / lines.length;
      const all = lists.slice();
      if (inMonth) {
        const p = (products[k] = products[k] || Object.assign({ k, title: String(l.title || '') }, zero()));
        p[ok ? 'delivered' : 'returned'] += qty;
        if (back) { p.fees += fee * part; p.profit -= fee * part; }
        all.push(p);
      }
      if (!ok) continue;
      const sale = value - (Number(o.discount) || 0) * part, unit = num(l.cost != null ? l.cost : costs[k]);
      all.forEach((x) => {
        x.sales += sale;
        if (unit == null) { x.unknown += qty; return; }
        x.cost += unit * qty; x.profit += sale - unit * qty;
      });
    }
  }
  const round = (x) => { for (const f of ['sales', 'cost', 'fees', 'profit']) x[f] = Math.round(x[f]); return x; };
  return {
    fee, total: round(total),
    months: Object.values(months).map(round).sort((a, b) => (a.m < b.m ? 1 : -1)),
    products: Object.values(products).map(round).sort((a, b) => b.profit - a.profit || b.sales - a.sales),
    wilayas: Object.values(wilayas).map(round).sort((a, b) => b.delivered - a.delivered || b.returned - a.returned)
  };
}

async function report(month) {
  const [r, costs, s] = await Promise.all([
    query("SELECT status, wilaya, discount, lines, to_char(created_at AT TIME ZONE 'Africa/Algiers','YYYY-MM') AS m FROM orders WHERE status NOT IN ('new','cancelled')"),
    getCosts(), getSettings(['return_fee'])
  ]);
  return buildReport(r.rows, costs, num(s.return_fee) || 0, month);
}

module.exports = { cleanCosts, getCosts, mergeCosts, report, num };
