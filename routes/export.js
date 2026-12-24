const express = require('express');
const { query, safeParse, getSettings } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/json', authRequired, async (req, res) => {
  const series = await query(`SELECT k,name,short,type,lang,genres,price,old,stock,vols,style,a,b,label,feat,img,art,author,description,active,sort_order,used FROM series ORDER BY k ASC`);
  const soon = await query('SELECT name,a,b,style,img,sort_order,active FROM soon ORDER BY sort_order ASC,id ASC');
  const hero = await query('SELECT item_id FROM hero ORDER BY sort_order ASC,id ASC');
  const orders = await query(`SELECT ref,name,phone,wilaya,com,addr,ship_method,ship_cost,sub_total,discount,promo_code,total,status,notes,admin_note,carrier,tracking,tracking_status,lines,created_at,updated_at FROM orders ORDER BY created_at DESC`);
  const s = await getSettings(['store_name', 'store_whatsapp', 'store_instagram', 'ship_home', 'ship_stopdesk', 'homesec_manga',
    'homesec_manhwa', 'homesec_novel', 'homesec_goods', 'herocats', 'catimg', 'blacklist', 'coupons', 'costs', 'return_fee']);
  const data = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    series: series.rows.map((r) => ({ ...r, genres: safeParse(r.genres, []), vols: safeParse(r.vols, []), feat: !!r.feat, active: !!r.active, desc: r.description || '' })),
    soon: soon.rows.map((r) => ({ ...r, active: !!r.active })),
    hero: hero.rows.map((r) => r.item_id),
    orders: orders.rows.map((r) => ({ ...r, ship_cost: Number(r.ship_cost), sub_total: Number(r.sub_total), total: Number(r.total), lines: safeParse(r.lines, []) })),
    settings: {
      store: { name: s.store_name, whatsapp: s.store_whatsapp, instagram: s.store_instagram },
      ship: { home: s.ship_home, stopdesk: s.ship_stopdesk },
      homesec: { manga: !!s.homesec_manga, manhwa: !!s.homesec_manhwa, novel: !!s.homesec_novel, goods: !!s.homesec_goods },
      herocats: safeParse(s.herocats, []),
      catimg: safeParse(s.catimg, {}),
      blacklist: safeParse(s.blacklist, []),
      coupons: safeParse(s.coupons, []),
      costs: safeParse(s.costs, {}),
      return_fee: s.return_fee
    }
  };
  res.setHeader('Content-Disposition', `attachment; filename="raystore-backup-${new Date().toISOString().slice(0,10)}.json"`);
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify(data, null, 2));
});

module.exports = router;
