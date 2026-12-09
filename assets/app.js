(function(){
'use strict';

/* ================= À PERSONNALISER ================= */
const STORE = { name:'raystore', whatsapp:'213000000000', instagram:'https://www.instagram.com/' }; // WhatsApp : format international sans +
const SHIP  = { home:600, stopdesk:500 }; // tarif de base (départ Alger), DA — barème Yalidine e-commerce public (à ajuster sur ton contrat)
const PAGE  = 12;

/* Les 69 wilayas, dans l'ordre officiel :
   wilayas 1–48 : décret n° 84-79 du 3 avril 1984 (JORADP) ;
   wilayas 49–58 : décret présidentiel n° 21-117 du 22 mars 2021 (JORADP n° 22) ;
   wilayas 59–69 : loi n° 26-06 du 4 avril 2026 + décret présidentiel n° 26-206 du 25 mai 2026 (JORADP n° 40).
   Jusqu'au 31 décembre 2026, une nouvelle wilaya reste administrée par sa mère :
   59 Aflou→Laghouat · 60 Barika→Batna · 61 El Kantara→Biskra · 62 Bir El Ater→Tébessa · 63 El Aricha→Tlemcen ·
   64 Ksar Chellala→Tiaret · 65 Aïn Ouessara→Djelfa · 66 Messaad→Djelfa · 67 Ksar El Boukhari→Médéa ·
   68 Bou Saâda→M'Sila · 69 El Abiodh Sidi Cheikh→El Bayadh (cf. NEW_OF_WILAYAS ci-dessous). */
const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar','Blida','Bouira',
  'Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger','Djelfa','Jijel','Sétif','Saïda',
  'Skikda','Sidi Bel Abbès','Annaba','Guelma','Constantine','Médéa','Mostaganem','M’Sila','Mascara','Ouargla',
  'Oran','El Bayadh','Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt','El Oued','Khenchela',
  'Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma','Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar',
  'Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet','El M’Ghair','El Meniaa',
  'Aflou','Barika','El Kantara','Bir El Ater','El Aricha','Ksar Chellala','Aïn Ouessara','Messaad','Ksar El Boukhari','Bou Saada','El Abiodh Sidi Cheikh'
];
/* Wilaya mère de chaque nouvelle wilaya (59–69), le temps de la période transitoire (fin le 31/12/2026). */
const NEW_OF_WILAYAS = { 59:3, 60:5, 61:7, 62:12, 63:13, 64:14, 65:17, 66:17, 67:26, 68:28, 69:32 };

const DEMOS  = ['shonen','seinen','shojo','josei','isekai'];
const GENRES = ['action','fantasy','romance','drama','horror','mystery','scifi','comedy','sport'];
const BOOKS  = ['manga','manhwa','novel'];
// Goodies : chaque catégorie = un type. Pour en ajouter une, ajoute-la ici + ses libellés (ty_xxx) + son icône dans GI.
const GOODS  = ['figurine','poster','apparel','accessory','cards','deco','plush','mug','sticker','jewelry','stationery','bag','phonecase'];
const TYPES  = BOOKS.concat(GOODS);
const isGood = ty=>GOODS.includes(ty);
const GI = {
  figurine:'<svg viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="2.8"/><path d="M8 21l1.5-9h5L16 21M9.5 12L6 9.5M14.5 12L18 9.5"/></svg>',
  poster:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 16l5-5 4 4 2-2 3 3"/></svg>',
  apparel:'<svg viewBox="0 0 24 24"><path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3c-.5 1.5-2 2.3-4 2.3S8.5 4.5 8 3z"/></svg>',
  accessory:'<svg viewBox="0 0 24 24"><circle cx="12" cy="6.5" r="3.5"/><path d="M12 10v5M9 15h6l-1 6h-4z"/></svg>',
  cards:'<svg viewBox="0 0 24 24"><rect x="4" y="6" width="11" height="15" rx="2"/><path d="M9 3h9a2 2 0 0 1 2 2v12"/></svg>',
  deco:'<svg viewBox="0 0 24 24"><path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/></svg>',
  plush:'<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="5"/><circle cx="6.5" cy="4.5" r="2"/><circle cx="17.5" cy="4.5" r="2"/><path d="M7 21c0-3 2-5 5-5s5 2 5 5zM10.5 9h.01M13.5 9h.01"/></svg>',
  mug:'<svg viewBox="0 0 24 24"><path d="M5 8h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v2M12 3v2"/></svg>',
  sticker:'<svg viewBox="0 0 24 24"><path d="M6 3h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM15 3v5h5M8.5 14.5c1 1.5 4 1.5 5 0"/></svg>',
  jewelry:'<svg viewBox="0 0 24 24"><circle cx="12" cy="15" r="5.5"/><path d="M9 7l3-4 3 4-3 2z"/></svg>',
  stationery:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12.5 8h3.5M12.5 12h3.5"/></svg>',
  bag:'<svg viewBox="0 0 24 24"><path d="M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  phonecase:'<svg viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2.5"/><circle cx="10.5" cy="6" r="1.3"/><path d="M12 19h.01"/></svg>'
};

/* Catalogue : la source de vérité est l'API (/api/products), gérée dans Admin > Produits.
   Aucun exemple n'est stocké dans le code.
   Rappel des champs utiles : img ('data:image/…' ou URL) pour une vraie couverture,
   art ('URL', optionnel) = grand dessin au trait du personnage affiché en fond, en fondu,
   sur la page produit (PNG/JPG/WebP, noir sur fond blanc ou transparent) ; sans art,
   la couverture est utilisée en fond. */
const SEED_SERIES = [];

/* Prochaines sorties : gérées dans Admin > Prochaines sorties (API /api/soon). */
const SEED_SOON = [];

/* Mise en avant de l'accueil : gérée dans Admin > Paramètres > Bannière d'accueil (API /api/hero). */
const SEED_HERO = [];
let SERIES = [];
let HOMESEC = { promo:true, manga:true, manhwa:true, novel:true, goods:true };
let SOON = [];
let HERO = [];

const DEF = { series:JSON.parse(JSON.stringify(SEED_SERIES)), soon:JSON.parse(JSON.stringify(SEED_SOON)), store:Object.assign({},STORE), ship:Object.assign({},SHIP), hero:SEED_HERO.slice(), homesec:Object.assign({},HOMESEC) };
let ITEMS = [], PMIN = 0, PMAX = 1000, SUM_ORD = 0, MORE_CACHE = {};

/* ================= Traductions ================= */
const I18N = {
fr:{
  cur:'DA', title:'raystore — Manga, goodies et plus',
  loading:'Chargement du catalogue…', cat_off:'Catalogue momentanément indisponible', cat_off_p:'Vérifie ta connexion internet puis réessaie.', retry:'Réessayer',
  nav_catalogue:'Catalogue', nav_manga:'Manga', nav_manhwa:'Manhwa', nav_novel:'Novels', nav_promo:'Promos', a_menu:'Navigation',
  a_search:'Rechercher', a_fav:'Favoris', a_cart:'Panier', a_lang:'العربية', lang_btn:'AR', a_wa:'Nous écrire sur WhatsApp', a_theme:'Changer de thème', f_admin:'Administration', m_ref:'Réf.',
  h1_a:'Tes', h1_b:'livrés en Algérie', h1_sr:'Tes manga, manhwa, novels et goodies livrés en Algérie', hero_cta:'Explorer la collection',
  mq:'Volumes officiels|Livraison dans les 69 wilayas|Paiement à la livraison|Confirmation sur WhatsApp',
  sec_popular:'Séries populaires', sec_promo:'Promotions', sec_soon:'Prochaines sorties', sec_manga:'Nouveaux mangas', sec_manhwa:'Nouveaux manhwas', sec_novel:'Nouveaux novels', sec_goods:'Nouveaux goodies',
  all_popular:'Voir toutes les séries', all_promo:'Voir toutes les promos', all_manga:'Voir tous les mangas', all_manhwa:'Voir tous les manhwas', all_novel:'Voir tous les novels', all_goods:'Voir tous les goodies',
  tag_popular:'Séries', tag_promo:'Promos', tag_manga:'Manga', tag_manhwa:'Manhwa', tag_novel:'Novels', tag_goods:'Goodies',
  all_note:'Parcours notre sélection complète de volumes officiels.', all_note_g:'Parcours notre sélection complète de goodies officiels.', soon:'Bientôt', promo:'Promo', vol:'Tome', book:'Livre',
  foot_tag:'Le manga, livré chez toi dans les 69 wilayas d\u2019Algérie.', f_shop:'Boutique', f_all:'Tous les volumes', f_promos:'Promotions', f_help:'Aide & infos', f_ship:'Livraison & paiement', f_contact:'Nous contacter', f_join:'Rejoins la communauté', f_copy:'Tous droits réservés.',
  cat_pill:'Volumes officiels', cat_pill_g:'Goodies officiels', cat_title:'Catalogue', cat_sub:'Trouve tes volumes officiels importés', cat_sub_g:'Trouve tes goodies préférés, importés et livrés chez toi', found:'trouvés',
  sort_new:'Plus récents', sort_lo:'Prix croissant', sort_hi:'Prix décroissant', sort_az:'A → Z', sort_aria:'Trier',
  filters:'Filtres', refine:'Affiner la sélection', reset:'Réinitialiser', genre:'Genre', all:'Tout', all_genres:'Tous les genres', language:'Langue', type:'Type', series:'Série', all_series:'Toutes les séries',
  price:'Prix', up_to:'Jusqu\u2019à', promo_only:'Promotions uniquement', promo_desc:'Afficher seulement les volumes en promo', cq_ph:'Rechercher dans les résultats…',   load_more:'Afficher plus', no_res:'Aucun volume ne correspond à ces filtres.', f_apply:'Voir les produits',
  lang_en:'Anglais', lang_fr:'Français', lang_ar:'Arabe',
  g_shonen:'Shonen', g_seinen:'Seinen', g_shojo:'Shojo', g_josei:'Josei', g_isekai:'Isekai', g_action:'Action', g_fantasy:'Fantasy', g_romance:'Romance', g_drama:'Drame', g_horror:'Horreur', g_mystery:'Mystère & Thriller', g_scifi:'Sci-Fi', g_comedy:'Comédie', g_sport:'Sport',
  ty_manga:'Manga', ty_manhwa:'Manhwa', ty_novel:'Novels',
  ty_goods:'Goodies', ty_figurine:'Figurines', ty_poster:'Posters', ty_apparel:'Vêtements', ty_accessory:'Accessoires', ty_cards:'Cartes', ty_deco:'Déco', ty_plush:'Peluches', ty_mug:'Mugs', ty_sticker:'Stickers', ty_jewelry:'Bijoux', ty_stationery:'Papeterie', ty_bag:'Sacs', ty_phonecase:'Coques', nav_goods:'Goodies', sec_goods:'Nouveaux goodies', all_goods:'Voir tous les goodies', tag_goods:'Goodies', sec_cats:'Explorer par catégorie', n_items:'articles',
  cart_title:'Mon panier', summary:'Résumé', est_ship:'Estimer la livraison (wilaya)', est_rates:'Tarifs de livraison estimés :', ship_home:'Livraison à domicile', ship_desk:'Point relais (stopdesk)',
  prod_total:'Total produits', place_order:'Passer la commande', ship_note:'* Les frais et le mode de livraison sont confirmés à l\u2019étape suivante.', unit_price:'Prix unitaire', remove:'Retirer', qty_less:'Diminuer la quantité', qty_more:'Augmenter la quantité',
  cart_empty:'Ton panier est vide', cart_empty_d:'Ajoute quelques volumes pour commencer.', browse_cat:'Voir le catalogue',
  co_title:'Commande', co_back:'Retour au panier', co_fin:'Finaliser la commande', co_info:'Informations de livraison', co_order:'Votre commande', co_sub:'Sous-total', co_notes:'Notes (facultatif)', co_remember:'Se souvenir de mes informations pour la prochaine fois', co_captcha:'Vérifie le captcha pour continuer.', f_name:'Nom complet', f_phone:'Téléphone', f_wilaya:'Wilaya', f_com:'Commune', f_addr:'Adresse complète', f_notes_ph:'Ex : Appeler avant de livrer…', ship_method:'Type de livraison', ship_cost:'Livraison', total:'Total', confirm:'Confirmer la commande',
  err_name:'Entre ton nom complet.', err_phone:'Numéro invalide : 10 chiffres, il commence par 05, 06 ou 07.', err_wilaya:'Choisis ta wilaya.', err_com:'Indique ta commune.', err_addr:'Indique ton adresse complète.',
  ok_t:'Commande passée !', ok_d:'Merci ! Ta commande a bien été enregistrée. On t\u2019appelle très vite pour confirmer la livraison.', ok_btn:'OK', ok_home:'Retour à la boutique', choose_wilaya:'Choisis ta wilaya',
  oos:'Épuisé', oos_msg:'Stock épuisé — commande impossible', stock_msg:'Stock disponible : {n}', stock_lbl:'Stock',
  m_title:'Nouvelle commande', m_name:'Nom', m_phone:'Téléphone', m_wilaya:'Wilaya', m_addr:'Adresse', m_ship:'Livraison', m_prod:'Produits', m_total:'Total',
  fav_title:'Favoris', fav_sub:'Volumes enregistrés pour plus tard ({n})', fav_empty:'Aucun favori pour l\u2019instant', fav_empty_d:'Parcours le catalogue et enregistre les volumes que tu veux retrouver.', browse_manga:'Voir les mangas',
  sm_ph:'Chercher un manga, un goodie…', sm_nav:'↑ ↓ pour naviguer', sm_open:'Entrée pour ouvrir', sm_none:'Aucun résultat pour « {q} ».', sm_close:'Fermer', sm_sug:'Suggestions',
  toast_cart:'Ajouté au panier', toast_fav:'Ajouté aux favoris', toast_unfav:'Retiré des favoris',
  p_add:'Ajouter au panier', p_added:'Ajouté', p_fav:'Favori', p_more:'Dans la même série', p_also:'Vous aimerez aussi', p_lang:'Langue', p_type:'Type', p_genre:'Genre', p_back:'Catalogue',
  cr_home:'Accueil', cr_nav:'Fil d\u2019Ariane', p_syn:'Synopsis', p_sheet:'Fiche technique', p_nod:'Pas encore de description pour ce volume.', p_qty:'Quantité', p_author:'Auteur',
  sh_title:'Livraison & paiement', sh_rates:'Tarifs estimés',
  s1t:'Commande', s1d:'Ajoute tes volumes au panier et envoie ta commande.', s2t:'Confirmation', s2d:'On t\u2019écrit sur WhatsApp pour vérifier la commande avec toi.', s3t:'Réception', s3d:'Tu paies quand le colis arrive chez toi.'
},
ar:{
  cur:'دج', title:'raystore — مانجا ومقتنيات',
  loading:'جارٍ تحميل الكتالوج…', cat_off:'الكتالوج غير متاح مؤقتًا', cat_off_p:'تحقق من اتصالك بالإنترنت ثم أعد المحاولة.', retry:'إعادة المحاولة',
  nav_catalogue:'الكتالوج', nav_manga:'مانجا', nav_manhwa:'مانهوا', nav_novel:'روايات', nav_promo:'العروض', a_menu:'التنقل',
  a_search:'بحث', a_fav:'المفضلة', a_cart:'السلة', a_lang:'Français', lang_btn:'FR', a_wa:'راسلنا على واتساب', a_theme:'تغيير المظهر', f_admin:'الإدارة', m_ref:'المرجع',
  h1_a:'', h1_b:'تصلك في الجزائر', h1_sr:'مانجا ومانهوا وروايات ومقتنيات تصلك في الجزائر', hero_cta:'استكشف المجموعة',
  mq:'مجلدات أصلية|توصيل إلى 69 ولاية|الدفع عند الاستلام|التأكيد عبر واتساب',
  sec_popular:'سلاسل رائجة', sec_promo:'العروض', sec_soon:'قريبًا', sec_manga:'مانجا جديدة', sec_manhwa:'مانهوا جديدة', sec_novel:'روايات جديدة', sec_goods:'مقتنيات جديدة',
  all_popular:'كل السلاسل', all_promo:'كل العروض', all_manga:'كل المانجا', all_manhwa:'كل المانهوا', all_novel:'كل الروايات', all_goods:'كل المقتنيات',
  tag_popular:'سلاسل', tag_promo:'عروض', tag_manga:'مانجا', tag_manhwa:'مانهوا', tag_novel:'روايات', tag_goods:'مقتنيات',
  all_note:'تصفّح مجموعتنا الكاملة من المجلدات الأصلية.', all_note_g:'تصفّح مجموعتنا الكاملة من المقتنيات الأصلية.', soon:'قريبًا', promo:'عرض', vol:'المجلد', book:'الكتاب',
  foot_tag:'المانجا تصلك إلى بيتك في ولايات الجزائر الـ 69.', f_shop:'المتجر', f_all:'كل المجلدات', f_promos:'العروض', f_help:'مساعدة ومعلومات', f_ship:'التوصيل والدفع', f_contact:'اتصل بنا', f_join:'انضم إلى المجتمع', f_copy:'جميع الحقوق محفوظة.',
  cat_pill:'مجلدات أصلية', cat_pill_g:'مقتنيات أصلية', cat_title:'الكتالوج', cat_sub:'اعثر على مجلداتك الأصلية المستوردة', cat_sub_g:'اعثر على مقتنياتك المفضلة المستوردة', found:'نتيجة',
  sort_new:'الأحدث', sort_lo:'السعر: الأقل أولًا', sort_hi:'السعر: الأعلى أولًا', sort_az:'A → Z', sort_aria:'ترتيب',
  filters:'التصفية', refine:'حسّن اختيارك', reset:'إعادة ضبط', genre:'التصنيف', all:'الكل', all_genres:'كل التصنيفات', language:'اللغة', type:'الفئة', series:'السلسلة', all_series:'كل السلاسل',
  price:'السعر', up_to:'حتى', promo_only:'العروض فقط', promo_desc:'عرض المجلدات المخفّضة فقط', cq_ph:'ابحث في النتائج…', load_more:'عرض المزيد', no_res:'لا يوجد مجلد يطابق هذه المعايير.', f_apply:'عرض المنتجات',
  lang_en:'الإنجليزية', lang_fr:'الفرنسية', lang_ar:'العربية',
  g_shonen:'شونن', g_seinen:'سينن', g_shojo:'شوجو', g_josei:'جوسي', g_isekai:'إيسيكاي', g_action:'أكشن', g_fantasy:'فانتازيا', g_romance:'رومانسي', g_drama:'دراما', g_horror:'رعب', g_mystery:'غموض وإثارة', g_scifi:'خيال علمي', g_comedy:'كوميديا', g_sport:'رياضة',
  ty_manga:'مانجا', ty_manhwa:'مانهوا', ty_novel:'روايات',
  ty_goods:'مقتنيات', ty_figurine:'مجسمات', ty_poster:'بوسترات', ty_apparel:'ملابس', ty_accessory:'إكسسوارات', ty_cards:'بطاقات', ty_deco:'ديكور', ty_plush:'دمى قطنية', ty_mug:'أكواب', ty_sticker:'ملصقات', ty_jewelry:'مجوهرات', ty_stationery:'قرطاسية', ty_bag:'حقائب', ty_phonecase:'أغلفة هاتف', nav_goods:'مقتنيات', sec_goods:'مقتنيات جديدة', all_goods:'كل المقتنيات', tag_goods:'مقتنيات', sec_cats:'تصفّح حسب الفئة', n_items:'منتج',
  cart_title:'سلتي', summary:'الملخص', est_ship:'تقدير التوصيل (الولاية)', est_rates:'تكلفة التوصيل التقديرية:', ship_home:'توصيل إلى المنزل', ship_desk:'مكتب التوصيل (ستوب ديسك)',
  prod_total:'مجموع المنتجات', place_order:'إتمام الطلب', ship_note:'* تكلفة التوصيل وطريقته تُؤكَّدان في الخطوة التالية.', unit_price:'سعر الوحدة', remove:'حذف', qty_less:'إنقاص الكمية', qty_more:'زيادة الكمية',
  cart_empty:'سلتك فارغة', cart_empty_d:'أضف بعض المجلدات لتبدأ.', browse_cat:'تصفّح الكتالوج',
  co_title:'إتمام الطلب', co_back:'العودة إلى السلة', co_fin:'إتمام الطلب', co_info:'معلومات التوصيل', co_order:'طلبك', co_sub:'المجموع الفرعي', co_notes:'ملاحظات (اختياري)', co_remember:'تذكّر بمعلوماتي على هذا الجهاز', co_captcha:'أكّد أنك لست روبوتاً للمتابعة.', f_name:'الاسم الكامل', f_phone:'الهاتف', f_wilaya:'الولاية', f_com:'البلدية', f_addr:'العنوان الكامل', f_notes_ph:'مثال: اتصل بي قبل التسليم…', ship_method:'طريقة التوصيل', ship_cost:'التوصيل', total:'المجموع', confirm:'تأكيد الطلب',
  err_name:'أدخل اسمك الكامل.', err_phone:'رقم غير صحيح: 10 أرقام تبدأ بـ 05 أو 06 أو 07.', err_wilaya:'اختر ولايتك.', err_com:'أدخل بلديتك.', err_addr:'أدخل عنوانك الكامل.',
  ok_t:'تم تأكيد الطلب', ok_d:'شكراً! تم تسجيل طلبك بنجاح. سنتصل بك قريباً لتأكيد التوصيل.', ok_btn:'حسناً', ok_home:'العودة إلى المتجر', choose_wilaya:'اختر ولايتك',
  oos:'نفذ المخزون', oos_msg:'الكمية نفدت — لا يمكن الطلب', stock_msg:'المخزون المتوفر : {n}', stock_lbl:'المخزون',
  m_title:'طلب جديد', m_name:'الاسم', m_phone:'الهاتف', m_wilaya:'الولاية', m_addr:'العنوان', m_ship:'التوصيل', m_prod:'المنتجات', m_total:'المجموع',
  fav_title:'المفضلة', fav_sub:'مجلدات حفظتها لوقت لاحق ({n})', fav_empty:'لا توجد مفضلات بعد', fav_empty_d:'تصفّح الكتالوج واحفظ المجلدات التي تريد العودة إليها.', browse_manga:'تصفّح المانجا',
  sm_ph:'ابحث عن مانجا أو سلسلة…', sm_nav:'استخدم ↑ ↓ للتنقل', sm_open:'Enter للفتح', sm_none:'لا نتائج لـ «{q}».', sm_close:'إغلاق', sm_sug:'اقتراحات',
  toast_cart:'أُضيف إلى السلة', toast_fav:'أُضيف إلى المفضلة', toast_unfav:'أُزيل من المفضلة',
  p_add:'أضف إلى السلة', p_added:'تمت الإضافة', p_fav:'المفضلة', p_more:'من نفس السلسلة', p_also:'قد يعجبك أيضاً', p_lang:'اللغة', p_type:'الفئة', p_genre:'التصنيف', p_back:'الكتالوج',
  cr_home:'الرئيسية', cr_nav:'مسار التنقل', p_syn:'الملخص', p_sheet:'البطاقة التقنية', p_nod:'لا يوجد وصف لهذا المجلد بعد.', p_qty:'الكمية', p_author:'المؤلف',
  sh_title:'التوصيل والدفع', sh_rates:'التكلفة التقديرية',
  s1t:'الطلب', s1d:'أضف المجلدات إلى السلة وأرسل طلبك.', s2t:'التأكيد', s2d:'نراسلك على واتساب لمراجعة الطلب معك.', s3t:'الاستلام', s3d:'تدفع عند وصول الطرد إلى بيتك.'
}};

I18N.fr.ship_home_sub='Livré chez toi';
I18N.fr.ship_desk_sub='Retrait au point relais';
I18N.ar.ship_home_sub='يُسلَّم إلى باب منزلك';
I18N.ar.ship_desk_sub='استلام من مكتب النقل';

/* ================= État ================= */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Clés internes sous préfixe rs_ (localStorage et sessionStorage).
   Les anciennes clés préfixées tk- sont migrées une seule fois au démarrage pour ne rien perdre aux visiteurs déjà habitués au site. */
const RS_KEYS = [
  ['rs_checkout_form', 'tk-form', 'local'],
  ['rs_api_base', 'tk-api', 'local'],
  ['rs_session', 'tk-token', 'session'],
  ['rs_admin', 'tk-adm', 'session'],
  ['rs_cart', 'tk-cart', 'local'],
  ['rs_favorites', 'tk-favs', 'local'],
  ['rs_wilaya', 'tk-wil', 'local'],
  ['rs_lang', 'tk-lang', 'local'],
  ['rs_orders', 'tk-orders', 'local'],
  ['rs_data', 'tk-data', 'local']
];
RS_KEYS.forEach(([nk, ok, scope]) => { try { const st = scope==='session' ? sessionStorage : localStorage; if (st.getItem(nk)===null && st.getItem(ok)!==null) st.setItem(nk, st.getItem(ok)); } catch(x){} });

let lang='fr', cart={}, favs=[], wilaya='16', shipM='home', route={path:'/',q:{},raw:'/'}, curRaw=null, forcedRaw=null, F=null, lastFocus=null, flipT=null;
let TS_SITE='';
const form={name:'',phone:'',addr:'',com:''};
try{ const sv=JSON.parse(localStorage.getItem('rs_checkout_form')||'null'); if(sv&&typeof sv==='object'){ form.name=sv.name||''; form.phone=sv.phone||''; form.addr=sv.addr||''; form.com=sv.com||''; if(sv.wil) wilaya=String(sv.wil); } }catch(x){}
const hasSavedForm=()=>{ try{ return !!localStorage.getItem('rs_checkout_form'); }catch(x){ return false; } };
try{
  const sl=localStorage.getItem('rs_lang');
  if(sl==='fr'||sl==='ar') lang=sl; else if((navigator.language||'').toLowerCase().indexOf('ar')===0) lang='ar';
  const c=JSON.parse(localStorage.getItem('rs_cart')||'{}'); if(c&&typeof c==='object') cart=c;
  const f=JSON.parse(localStorage.getItem('rs_favorites')||'[]'); if(Array.isArray(f)) favs=f;
  wilaya=localStorage.getItem('rs_wilaya')||'16';
}catch(e){}
const t=(k,v)=>{ let s=I18N[lang][k]; if(s==null) s=I18N.fr[k]; if(s==null) s=k; if(v) Object.keys(v).forEach(x=>{s=s.replace('{'+x+'}',v[x]);}); return s; };
const byId=id=>ITEMS.find(i=>i.id===id);
let orders=[]; try{ const o=JSON.parse(localStorage.getItem('rs_orders')||'[]'); if(Array.isArray(o)) orders=o; }catch(e){}
/* ---- API backend : commandes synchronisées + notification Telegram ---- */
let API_BASE=''; try{ API_BASE=String(localStorage.getItem('rs_api_base')||'').replace(/\/+$/,''); }catch(x){}
const apiTok=()=>{ try{ return sessionStorage.getItem('rs_session')||''; }catch(x){ return ''; } };
function apiHeaders(tok){ const h={'content-type':'application/json'}; if(tok) h.authorization='Bearer '+tok; return h; }
async function apiReq(path,opt){
  opt=opt||{};
  const ctl=new AbortController(), to=setTimeout(()=>ctl.abort(),opt.timeout||8000);
  try{
    const r=await fetch(API_BASE+path,{method:opt.method||'GET',cache:'no-store',headers:apiHeaders(opt.auth?apiTok():null),body:opt.body!==undefined?JSON.stringify(opt.body):undefined,signal:ctl.signal});
    if(!r.ok){
      const err=new Error('HTTP '+r.status); err.status=r.status;
      err.body=await r.json().catch(()=>null);
      throw err;
    }
    return await r.json().catch(()=>null);
  }finally{ clearTimeout(to); }
}
/* ---- Synchronisation catalogue / paramètres avec le serveur ---- */
const syncFail=()=>toast('Sauvegarde serveur impossible (backend injoignable)');
function srvSeries(s){
  return {k:s.k,name:s.name,short:s.short||'',type:s.type,lang:s.lang||'',genres:Array.isArray(s.genres)?s.genres:[],price:s.price||0,old:s.old||0,
    stock:(s.stock==null||s.stock==='')?99:Math.max(0,Math.floor(+s.stock||0)),vols:Array.isArray(s.vols)?s.vols:[],style:s.style||s.type,
    a:s.a,b:s.b,label:s.label||'',feat:!!s.feat,img:s.img||'',art:s.art||'',author:s.author||'',desc:s.desc||''};
}
function pushSeries(s){ return apiReq('/api/products/'+encodeURIComponent(s.k),{method:'PUT',auth:true,body:srvSeries(s),timeout:20000}); }
function pushNewSeries(s){ return apiReq('/api/products',{method:'POST',auth:true,body:srvSeries(s),timeout:20000}); }
function pushDelSeries(k){ return apiReq('/api/products/'+encodeURIComponent(k),{method:'DELETE',auth:true}); }
function pushAllProducts(){ return apiReq('/api/products/replace',{method:'PUT',auth:true,body:{series:SERIES.map(srvSeries)},timeout:60000}); }
function pushSoon(){ return apiReq('/api/soon/replace',{method:'PUT',auth:true,body:{soon:SOON.map(x=>({name:x.name,a:x.a,b:x.b,style:x.style,img:x.img||'',active:x.active!==false}))},timeout:20000}); }
function pushHero(){ return apiReq('/api/hero',{method:'PUT',auth:true,body:{items:HERO},timeout:20000}); }
function pushSettings(patch){ return apiReq('/api/settings',{method:'PUT',auth:true,body:patch,timeout:20000}); }
function pushStoreAll(){
  return Promise.all([
    pushAllProducts(), pushSoon(), pushHero(),
    pushSettings({store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk},homesec:HOMESEC})
  ]);
}
function refreshStock(rerender){
  return apiReq('/api/products',{timeout:20000}).then(pr=>{
    if(!Array.isArray(pr)) return;
    SERIES=pr.map(s=>{ const c=JSON.parse(JSON.stringify(s)); if(c.desc==null) c.desc=''; return c; });
    SERIES.forEach(normSeries);
    try{ persist(); }catch(x){}
    rebuild();
    if(rerender) render();
  }).catch(()=>{});
}
let bootDone=false;
/* Tant que le serveur n'a pas répondu, on n'affiche pas le catalogue de
   démonstration : soit le cache local existe (visiteur déjà venu), soit on
   montre un squelette de chargement. */
let BOOTED=false, BOOT_FAILED=false;
async function bootSync(){
  let changed=false;
  try{
    const res=await Promise.all([
      apiReq('/api/settings',{timeout:20000}).catch(()=>null),
      apiReq('/api/products',{timeout:20000}).catch(()=>null),
      apiReq('/api/soon',{timeout:20000}).catch(()=>null),
      apiReq('/api/hero',{timeout:20000}).catch(()=>null)
    ]);
    const st=res[0], pr=res[1], so=res[2], he=res[3];
    if(st&&st.store){
      if(st.store.name) STORE.name=String(st.store.name);
      if(st.store.whatsapp) STORE.whatsapp=String(st.store.whatsapp).replace(/\D/g,'');
      if(st.store.instagram!=null) STORE.instagram=String(st.store.instagram);
      if(st.ship){ if(st.ship.home!=null) SHIP.home=Number(st.ship.home)||0; if(st.ship.stopdesk!=null) SHIP.stopdesk=Number(st.ship.stopdesk)||0; }
      if(st.homesec) Object.keys(HOMESEC).forEach(k=>{ if(st.homesec[k]!=null) HOMESEC[k]=!!st.homesec[k]; });
      if(st.turnstile&&st.turnstile.site_key) TS_SITE=String(st.turnstile.site_key);
    }
    if(Array.isArray(pr)){
      const next=JSON.stringify(pr);
      const cur=SERIES.length?JSON.stringify(SERIES):'';
      if(next!==cur){
        SERIES=pr.map(s=>{ const c=JSON.parse(JSON.stringify(s)); if(c.desc==null) c.desc=''; return c; });
        SERIES.forEach(normSeries); changed=true;
      }
    }
    if(Array.isArray(so)){
      if(so.length){ SOON=so.map(x=>({name:x.name,a:x.a,b:x.b,style:x.style,img:x.img||''})); changed=true; }
      else if(admOK) pushSoon().catch(()=>{});
    }
    if(Array.isArray(he)){
      if(he.length){ HERO=he.map(String); changed=true; }
      else if(admOK) pushHero().catch(()=>{});
    }
    netWarn(false);
    if(changed){ try{ persist(); }catch(x){} }
  }catch(x){
    /* Serveur injoignable : on garde les données locales mais on le dit clairement. */
    BOOT_FAILED=true;
    netWarn(true);
  }finally{
    const firstBoot=!BOOTED;
    BOOTED=true;
    rebuild(); applyLang(); renderFoot();
    if(firstBoot||changed) render();
    /* Préchargement des couvertures uniquement après chargement complet de la page
       (idle) : ne se bat plus avec les images visibles à l'ouverture. */
    if('requestIdleCallback' in window) requestIdleCallback(preloadImgs,{timeout:8000});
    else window.addEventListener('load',()=>setTimeout(preloadImgs,3000));
  }
}
let _lastSync=0;
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible') return;
  if(Date.now()-_lastSync<30000) return;
  _lastSync=Date.now();
  refreshAll();
});
function refreshAll(){ bootDone=true; bootSync().catch(()=>{}); }
function netWarn(on){
  let b=document.getElementById('netwarn');
  if(on&&!b){
    b=document.createElement('div'); b.id='netwarn'; b.setAttribute('role','alert');
    b.innerHTML='\u26a0\ufe0f Connexion au serveur impossible \u2014 donn\u00e9es locales (appuie pour r\u00e9essayer)';
    b.addEventListener('click',()=>{ refreshAll(); });
    document.body.appendChild(b);
  } else if(!on&&b) b.remove();
}
function normSeries(s){
  const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#5b3b7a';
  s.k=String(s.k); s.name=String(s.name||''); s.type=TYPES.includes(s.type)?s.type:'manga'; s.lang=isGood(s.type)?'':(['en','fr','ar'].includes(s.lang)?s.lang:'fr');
  s.genres=isGood(s.type)?[]:(Array.isArray(s.genres)?s.genres:[]).filter(g=>DEMOS.includes(g)||GENRES.includes(g)); if(!s.genres.length&&!isGood(s.type)) s.genres=['action'];
  s.vols=(Array.isArray(s.vols)?s.vols:[]).map(Number).filter(n=>n>0);
  s.price=Math.max(0,+s.price||0); s.old=+s.old>s.price?+s.old:0;
  s.style=TYPES.includes(s.style)?s.style:s.type; s.a=hex(s.a); s.b=hex(s.b); s.label=s.label==='book'?'book':'';
  s.feat=!!s.feat; s.img=s.img||''; s.art=s.art||''; s.author=s.author||''; s.short=s.short||'';
  s.stock=(s.stock==null||s.stock==='')?99:Math.max(0,Math.floor(+s.stock||0));
  return s;
}
let HAS_CACHE=false;   /* un catalogue a-t-il déjà été reçu (cache local) ? */
function loadData(){
  try{
    const d=JSON.parse(localStorage.getItem('rs_data')||'null'); if(!d) return;
    /* Nettoyage : les anciennes versions stockaient le mot de passe admin en clair. */
    if('pass' in d){ try{ delete d.pass; localStorage.setItem('rs_data',JSON.stringify(d)); }catch(x){} }
    if(Array.isArray(d.series)){
      /* Source de vérité = le serveur. On ne réinjecte plus les exemples du code :
         tous les utilisateurs voient exactement le catalogue servi par l'API. */
      SERIES=d.series; HAS_CACHE=true;
    }
    if(Array.isArray(d.soon)) SOON=d.soon;
    if(d.homesec&&typeof d.homesec==='object') Object.assign(HOMESEC,d.homesec);
    if(d.store&&typeof d.store==='object') Object.assign(STORE,d.store);
    if(d.ship&&typeof d.ship==='object') Object.assign(SHIP,d.ship);
    if(Array.isArray(d.hero)) HERO=d.hero.map(String);
  }catch(e){}
}
function rebuild(){
  SERIES.forEach(normSeries);
  ITEMS=[];
  MORE_CACHE={};
  SERIES.forEach(s=>s.vols.forEach(v=>ITEMS.push({id:s.k+'-'+v,s,vol:v,price:s.price,old:s.old||0})));
  ITEMS.forEach((it,i)=>{ it.order=ITEMS.length-i; });
  const oMin=PMIN, oMax=PMAX;
  const ps=ITEMS.map(i=>i.price); PMIN=ps.length?Math.min(...ps):0; PMAX=ps.length?Math.max(...ps):1000; if(PMAX<=PMIN) PMAX=PMIN+100;
  SUM_ORD=ITEMS.length;
  Object.keys(cart).forEach(id=>{ if(!byId(id)||!(cart[id]>0)) delete cart[id]; });
  favs=favs.filter(id=>byId(id));
  /* Un filtre resté sur l'ancienne borne (non touché par le client) suit la nouvelle plage,
     sinon le 1er chargement (plage par défaut 0–1000) masque tout produit plus cher. */
  if(F){ if(F.max>=oMax||F.max>PMAX) F.max=PMAX; if(F.min<=oMin||F.min<PMIN) F.min=PMIN; }
}
loadData(); rebuild();

/* Préchargement en arrière-plan de toutes les images du catalogue dès l'ouverture du site :
   le navigateur les met en cache pendant que l'utilisateur regarde la page d'accueil. */
const _imgQ=[]; const _imgSeen=new Set(); let _imgRun=0;
function queueImg(u){
  if(!u||_imgSeen.has(u)) return; _imgSeen.add(u); _imgQ.push(u); pumpImg();
}
function pumpImg(){
  while(_imgRun<3&&_imgQ.length){
    const u=_imgQ.shift(); _imgRun++;
    const im=new Image();
    im.onload=im.onerror=()=>{ _imgRun--; pumpImg(); };
    im.src=u;
  }
}
function preloadImgs(){
  try{
    /* Plafonné : on réchauffe le cache pour les premières couvertures seulement,
       sans saturer le réseau pendant le rendu de la page. */
    let n=0;
    const q=u=>{ if(u&&n<40){ queueImg(u); n++; } };
    SERIES.forEach(s=>{ q(s.img); q(s.art); });
    SOON.forEach(s=>q(s.img));
  }catch(e){}
}

const save=()=>{ try{ localStorage.setItem('rs_cart',JSON.stringify(cart)); localStorage.setItem('rs_favorites',JSON.stringify(favs)); localStorage.setItem('rs_wilaya',wilaya); }catch(e){} };
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0'+t('cur');
const serLabel=s=>s.name+(s.type==='manga'?' '+t('lang_'+s.lang):'');
const itemTitle=it=>isGood(it.s.type)?serLabel(it.s):(it.s.name&&/tome/i.test(it.s.name)?it.s.name:serLabel(it.s)+' \u2014 '+t(it.s.label||'vol')+' '+it.vol);
window.CSIMG=(sel,o)=>{ const it=byId(o.value); return it?itemCover(it):null; };
const serTag=it=>isGood(it.s.type)?t('ty_'+it.s.type):(it.s.name&&/tome/i.test(it.s.name)?it.s.name.replace(/\s*[—-]?\s*Tome\s*\d+.*/i,'').trim():serLabel(it.s));
const cartCount=()=>Object.keys(cart).reduce((a,k)=>a+cart[k],0);
const cartSum=()=>Object.keys(cart).reduce((a,k)=>a+byId(k).price*cart[k],0);
/* Grille tarifaire de livraison — barème Yalidine Express e-commerce (coût du colis ≤ 5 kg en DA, départ Alger 16).
   SHIP = montant depuis Alger, ZONE_ADD = supplément par zone. À ajuster selon ton contrat Yalidine.
   Zone 1 Couronne : Blida(9), Boumerdès(35), Tipaza(42) — 700/500
   Zone 2 Nord (29 wilayas) : Chlef(2), Oum El Bouaghi(4), Batna(5), Béjaïa(6), Bouira(10), Tlemcen(13), Tiaret(14), Tizi Ouzou(15),
     Jijel(18), Sétif(19), Saïda(20), Skikda(21), Sidi Bel Abbès(22), Annaba(23), Guelma(24), Constantine(25), Médéa(26), Mostaganem(27),
     M'Sila(28), Mascara(29), Oran(31), Bordj Bou Arréridj(34), El Tarf(36), Tissemsilt(38), Khenchela(40), Souk Ahras(41), Mila(43),
     Aïn Defla(44), Aïn Témouchent(46) — 900/650
   Zone 3 Hautes plaines : Laghouat(3), Biskra(7), Tébessa(12), Djelfa(17), Ouargla(30), El Oued(39), Ghardaïa(47), Relizane(48), Ouled Djellal(51) — 1050/800
   Zone 4 Sud profond : Adrar(1), Béchar(8), Touggourt(55), El M'Ghair(57), El Meniaa(58) — 1500/1200
   Zone 5 Grand Sud : Tamanrasset(11), El Bayadh(32), Illizi(33), Tindouf(37), Timimoun(49), Bordj Badji Mokhtar(50), Béni Abbès(52),
     In Salah(53), In Guezzam(54), Djanet(56) — 1700/1300 */
const ZONE_ADD = { home:[0,100,300,450,900,1100], stopdesk:[0,0,150,300,700,800] };
const ZONES = {
  couronne:[9,35,42],
  nord:[2,4,5,6,10,13,14,15,18,19,20,21,22,23,24,25,26,27,28,29,31,34,36,38,40,41,43,44,46],
  hautesPlaines:[3,7,12,17,30,39,47,48,51],
  sudProfond:[1,8,55,57,58],
  grandSud:[11,32,33,37,49,50,52,53,54,56]
};
const shipZone=w=>{ w=Number(w)||16; w=NEW_OF_WILAYAS[w]||w; return w===16?0:ZONES.couronne.includes(w)?1:ZONES.nord.includes(w)?2:ZONES.hautesPlaines.includes(w)?3:ZONES.sudProfond.includes(w)?4:ZONES.grandSud.includes(w)?5:2; };
const shipFor=(m,w)=>SHIP[m]+ZONE_ADD[m][shipZone(w===undefined?wilaya:w)];
const shipCost=()=>shipFor(shipM);
const fromP=v=>(lang==='ar'?'\u0627\u0628\u062a\u062f\u0627\u0621\u064b \u0645\u0646 ':'\u00c0 partir de ')+fmt(v);
function refreshShip(){ $$('[data-sh]').forEach(b=>{ b.textContent=fmt(shipFor(b.dataset.sh)); }); const a=$('#ckShip'); if(a) a.textContent=fmt(shipCost()); const tt=$('#ckTot'); if(tt) tt.textContent=fmt(cartSum()+shipCost()); }
const wilName=code=>code+' - '+WILAYAS[+code-1];

const ICK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const IC={
  arrow:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9.5C1.5 8.3 3.5 5 6.7 5c2 0 3.5 1 5.3 2.9C13.8 6 15.3 5 17.3 5c3.2 0 5.2 3.3 4 6.5C19.5 16.4 12 21 12 21z"/></svg>',
  cart:'<svg viewBox="0 0 24 24"><path d="M3 4h2.4l2.1 10.5h10.2l1.9-7.8H6.1"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  down:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  book:'<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h12"/></svg>',
  filter:'<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>',
  truck:'<svg viewBox="0 0 24 24"><path d="M2 6h11v10H2zM13 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
  shop:'<svg viewBox="0 0 24 24"><path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9c0 1.7 1.5 2.5 2.7 2.5S9.3 10.7 9.3 9c0 1.7 1.4 2.5 2.7 2.5s2.7-.8 2.7-2.5c0 1.7 1.5 2.5 2.7 2.5S20 10.7 20 9"/></svg>',
  insta:'<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/></svg>',
  theme:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/></svg>',
  wa:'<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12.04 2a9.9 9.9 0 0 0-8.47 15.02L2 22l5.1-1.34A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.3 14.96l-.3-.19-3.03.8.81-2.95-.2-.31A8.1 8.1 0 0 1 12.04 3.8zM8.6 7.4c-.2 0-.5.07-.75.35-.26.28-.98.96-.98 2.34 0 1.38 1 2.72 1.14 2.9.14.2 1.95 3.1 4.83 4.22 2.39.94 2.87.75 3.39.7.52-.05 1.67-.68 1.9-1.34.24-.66.24-1.22.17-1.34-.07-.12-.26-.19-.54-.33-.28-.14-1.67-.82-1.93-.92-.26-.1-.45-.14-.64.14-.19.28-.73.92-.9 1.1-.16.2-.33.21-.61.07-.28-.14-1.2-.44-2.28-1.4-.84-.75-1.41-1.68-1.58-1.96-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.5.14-.16.19-.28.28-.47.1-.19.05-.35-.02-.5-.07-.14-.64-1.55-.88-2.12-.23-.55-.47-.48-.64-.49z"/></svg>'
};

/* ================= Couvertures ================= */
/* Optimise la livraison des images Cloudinary : format auto (AVIF/WebP),
   qualité auto et largeur adaptée au contexte. Les autres URL passent telles quelles. */
function cImg(u,w){
  u=String(u||'');
  if(u.indexOf('res.cloudinary.com/')<0||u.indexOf('/image/upload/')<0) return u;
  const p=u.split('/image/upload/');
  if(p.length!==2) return u;
  const tr='f_auto,q_auto:good'+(w?',w_'+Math.round(w)+',c_limit':'');
  return p[0]+'/image/upload/'+tr+'/'+p[1];
}
/* Minimise l'écriture : réduit un texte trop long sans couper au milieu d'un mot. */
function minText(str,n){
  str=String(str==null?'':str).replace(/\s+/g,' ').trim();
  if(str.length<=n) return str;
  let cut=str.slice(0,n), sp=cut.lastIndexOf(' ');
  if(sp>n*0.55) cut=cut.slice(0,sp);
  return cut.replace(/[\s\-—–,;:.]+$/,'')+'…';
}
/* Titre compact pour les cartes (le nom complet reste sur la fiche produit). */
function dispTitle(it){
  const short=String(it.s.short||'').trim();
  if(short) return minText(short,34);
  if(isGood(it.s.type)||(it.s.name&&/tome/i.test(it.s.name))) return minText(it.s.name,34);
  const base=serLabel(it.s), suffix=' — '+t(it.s.label||'vol')+' '+it.vol;
  return (base.length>24?minText(base,24):base)+suffix;
}
function coverTitle(o){
  const raw=String(o.title==null?'':o.title);
  return o.explicit?raw:minText(raw,24);
}
function cover(o){
  if(o.img) return '<div class="cv cv-img"><img src="'+esc(cImg(o.img,o.w||600))+'" alt=""'+(o.pri?' fetchpriority="high" decoding="async"':' loading="lazy" decoding="async"')+'></div>';
  if(isGood(o.style)){ const L2=Math.max(...String(o.title).split(/\s+/).map(w=>w.length)), f2=Math.max(9,Math.min(12,60/(0.5*L2))).toFixed(1); return '<div class="cv cv-good" style="--a:'+o.a+';--b:'+o.b+';--fs:'+f2+'cqw" aria-hidden="true"><span class="cv-i">'+(GI[o.style]||'')+'</span><span class="cv-t">'+esc(coverTitle(o))+'</span></div>'; }
  const L=Math.max(...String(o.title).split(/\s+/).map(w=>w.length));
  const fs=Math.max(9,Math.min(26,86/(0.44*L))).toFixed(1);
  const st=BOOKS.includes(o.style)?o.style:'manga';
  return '<div class="cv cv-'+st+'" style="--a:'+o.a+';--b:'+o.b+';--fs:'+fs+'cqw" aria-hidden="true"><span class="cv-t">'+esc(coverTitle(o))+'</span>'+(o.vol!=null?'<span class="cv-v">'+o.vol+'</span>':'')+(o.author?'<span class="cv-x">'+esc(o.author)+'</span>':'')+'</div>';
}
const itemCover=(it,pri,w)=>cover({title:it.s.short||it.s.name,explicit:!!it.s.short,vol:it.vol,style:it.s.style,a:it.s.a,b:it.s.b,author:it.s.author,img:it.s.img,pri:pri,w:w});
const serCover=(k,v)=>itemCover(byId(k+'-'+v));

/* ================= Cartes ================= */
function card(it){
  const fav=favs.includes(it.id), ti=itemTitle(it), oos=!(+it.s.stock>0);
  const pills=(it.old?'<span class="pillb">'+t('promo')+'</span>':'')+(oos?'<span class="pillb" style="background:#c0392b'+(it.old?';bottom:38px':'')+'">'+t('oos')+'</span>':'');
  return '<article class="card"><a class="c-img" href="#/p/'+it.id+'" tabindex="-1" aria-hidden="true">'+itemCover(it,0,400)+pills+'</a>'
   +'<div class="c-body"><p class="c-ser">'+esc(serTag(it))+'</p><h3 class="c-t"><a href="#/p/'+it.id+'">'+esc(dispTitle(it))+'</a></h3>'
   +'<div class="c-foot"><p class="c-pr">'+(it.old?'<s>'+fmt(it.old)+'</s>':'')+'<b>'+fmt(it.price)+'</b></p>'
   +'<div class="c-act"><button class="rb s fv" type="button" data-fav="'+it.id+'" aria-pressed="'+fav+'" aria-label="'+esc(t('a_fav')+' : '+ti)+'">'+IC.heart+'</button>'
   +(oos
     ?'<button class="rb s atc-s" type="button" disabled aria-label="'+esc(t('oos')+' : '+ti)+'"><span class="atc-i">'+IC.cart+'</span></button>'
     :'<button class="rb s atc-s" type="button" data-add="'+it.id+'" aria-label="'+esc(t('p_add')+' : '+ti)+'"><span class="atc-i">'+IC.cart+'</span><span class="atc-c">'+ICK+'</span></button>')
   +'</div></div></div></article>';
}
function allCard(href,tagK,titleK,items){
  const a=items[0];
  return '<div class="allw">'
   +'<a class="card" href="'+href+'"><div class="all-img"><div class="ghost">'+itemCover(a)+'</div><span class="all-l">'+esc(t(titleK))+'</span></div>'
   +'<div class="c-body"><p class="c-ser">'+t(tagK)+'</p><p class="c-note">'+t(tagK==='tag_goods'?'all_note_g':'all_note')+'</p></div></a></div>';
}
function rowSec(secK,items,all){
  if(!items.length) return '';
  /* Les rangées sont forcées en LTR (même en arabe) : l'ordre DOM est donc
     toujours gauche→droite, la carte "voir tout" reste à la fin (à droite). */
  const seeAll=allCard(all.href,all.tag,all.title,items), cards=items.map(card).join('');
  const rowHtml=cards+seeAll;
  return '<section class="sec"><div class="sec-in pad w-xl"><div class="sec-top"><h2 class="sec-h">'+t(secK)+'</h2></div><div class="row">'
    +rowHtml+'</div></div></section>';
}
function marquee(){
  const items=t('mq').split('|'); let set='';
  for(let r=0;r<3;r++) items.forEach(x=>{ set+='<span>'+esc(x)+'</span>'+IC.star; });
  return '<div class="mq" tabindex="0" role="group" aria-label="'+esc(items.join(', '))+'"><div class="mq-track"><div class="mq-set" aria-hidden="true">'+set+'</div><div class="mq-set" aria-hidden="true">'+set+'</div></div></div>';
}

/* ================= Vues ================= */
const FLIP_WORDS=['nav_manga','nav_manhwa','nav_novel','nav_goods'];
function catStrip(){
  const n=ty=>ITEMS.filter(i=>ty==='goods'?isGood(i.s.type):i.s.type===ty).length;
  const tile=(ty,g)=>'<a class="catt'+(g?' g':'')+'" href="#/catalogue?type='+ty+'"><span class="ci">'+(GI[ty]||IC.book)+'</span><b>'+esc(t('ty_'+ty))+'</b><small>'+n(ty)+' '+t('n_items')+'</small></a>';
  return '<section class="sec"><div class="sec-in pad w-xl"><div class="sec-top"><h2 class="sec-h">'+t('sec_cats')+'</h2></div><div class="cats">'+BOOKS.filter(n).map(k=>tile(k,0)).join('')+GOODS.filter(n).map(k=>tile(k,1)).join('')+'</div></div></section>';
}
function mkPool(pref){
  const seen={}, pool=[];
  pref.map(id=>byId(id)).filter(Boolean).forEach(it=>{ if(!seen[it.s.k]){ seen[it.s.k]=1; pool.push(it); } });
  ITEMS.forEach(it=>{ if(!seen[it.s.k]){ seen[it.s.k]=1; pool.push(it); } });
  return pool;
}
const FAN_SLOTS=[[-2.4,.95,-14,1],[-1.7,.64,-8,2],[-.88,.33,-4,3],[0,0,0,7],[.88,.33,4,3],[1.7,.64,8,2],[2.4,.95,14,1]];
function fanSet(el,slot){
  const f=FAN_SLOTS[+slot];
  el.dataset.slot=slot;
  el.style.setProperty('--dx',f[0]);
  el.style.setProperty('--dy',f[1]);
  el.style.setProperty('--r',f[2]+'deg');
  el.style.setProperty('--z',f[3]);
}
function fanSpin(fan,d,n){
  n=Math.max(1,Math.min(3,+n||1));
  fan.classList.add('spin');
  clearTimeout(fan._spinT);
  fan._spinT=setTimeout(()=>fan.classList.remove('spin'),640);
  const shift=d*n;
  fan.querySelectorAll('.fc').forEach(el=>{
    const cur=+el.dataset.slot, next=((cur+shift)%7+7)%7;
    if(Math.abs(next-cur)>3){
      const tok=el._fanTok=(el._fanTok||0)+1;
      el.style.transition='none';
      el.style.opacity='0';
      el.style.scale='.55';
      fanSet(el,next);
      setTimeout(()=>{
        if(el._fanTok!==tok) return;
        el.style.transition='';
        requestAnimationFrame(()=>{ if(el._fanTok===tok){ el.style.opacity=''; el.style.scale=''; } });
      },170);
    } else {
      el._fanTok=(el._fanTok||0)+1;
      el.style.transition='';
      el.style.opacity='';
      el.style.scale='';
      fanSet(el,next);
    }
  });
}
function fanTurn(fc){
  const fan=fc.closest('.fan'); if(!fan) return;
  const cur=+fc.dataset.slot;
  if(cur===3){ if(fc.dataset.id) go('/p/'+fc.dataset.id); return; }
  const d=cur<3?-1:1;
  fanSpin(fan,d);
}
/* Balayage horizontal du fan : rotation type roue, les cartes passent derrière. */
let fanDrag=null, fanSwipeAt=0;
document.addEventListener('pointerdown',e=>{
  const fan=e.target.closest('.fan');
  if(!fan||e.button>0) return;
  fanDrag={fan,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false,lastX:e.clientX,lastT:performance.now(),vx:0};
});
document.addEventListener('pointermove',e=>{
  if(!fanDrag||e.pointerId!==fanDrag.id) return;
  const dx=e.clientX-fanDrag.x, dy=e.clientY-fanDrag.y;
  if(!fanDrag.moved&&(Math.abs(dx)<10||Math.abs(dx)<=Math.abs(dy))) return;
  fanDrag.moved=true;
  const now=performance.now(), dt=now-fanDrag.lastT;
  if(dt>0&&dt<140) fanDrag.vx=(e.clientX-fanDrag.lastX)/dt;
  fanDrag.lastX=e.clientX; fanDrag.lastT=now;
});
function fanDragEnd(e){
  if(!fanDrag||e.pointerId!==fanDrag.id) return;
  const fan=fanDrag.fan, dx=e.clientX-fanDrag.x, dy=e.clientY-fanDrag.y, moved=fanDrag.moved;
  const vx=performance.now()-fanDrag.lastT>120?0:fanDrag.vx;
  fanDrag=null;
  if(!moved||Math.abs(dx)<=Math.abs(dy)) return;
  const total=Math.abs(dx)+Math.abs(vx)*110;
  if(total<40) return;
  const n=Math.max(1,Math.min(3,Math.round(total/90)));
  fanSpin(fan,dx<0?-1:1,n);
  fanSwipeAt=Date.now()+650;
}
document.addEventListener('pointerup',fanDragEnd);
document.addEventListener('pointercancel',fanDragEnd);
/* Squelette affiché pendant le tout premier chargement (avant la réponse du serveur).
   Objectif : ne jamais montrer le catalogue de démonstration / d'anciens produits. */
function viewSkeleton(){
  const a=t('h1_a');
  const card='<span class="sk"></span>';
  const status='<p class="sr" role="status" aria-live="polite">'+esc(t('loading'))+'</p>';
  if(route.path==='/catalogue'){
    return '<section class="page pad w-xl"><div class="cat-head"><div><h1>'+esc(t('cat_title'))+'</h1></div></div>'
      +'<div class="sk-row" aria-hidden="true">'+card+card+card+card+card+card+card+card+'</div>'+status+'</section>';
  }
  return '<section class="hero"><div class="hero-in pad"><h1 class="hero-h1"><span class="sr">'+esc(t('h1_sr'))+'</span><span aria-hidden="true">'+(a?esc(a)+' ':'')+'<span class="flip">'+esc(t(FLIP_WORDS[0]))+'</span><br>'+esc(t('h1_b'))+'</span></h1>'
    +'<a class="btn" style="margin-top:clamp(16px,2vw,26px)" href="#/catalogue">'+t('hero_cta')+'</a></div>'
    +'<div class="sk-hero" aria-hidden="true">'+card+card+card+card+card+card+card+'</div></section>'
    +marquee()
    +'<section class="sec"><div class="sec-in pad w-lg"><div class="sk-row" aria-hidden="true">'+card+card+card+card+'</div></div></section>'
    +status;
}
function emptyState(){
  return '<section class="sec"><div class="sec-in pad w-lg"><div class="empty">'
    +'<h2 class="sec-h">'+esc(t('cat_off'))+'</h2><p>'+esc(t('cat_off_p'))+'</p>'
    +'<button class="btn soft" type="button" data-retry>'+esc(t('retry'))+'</button></div></div></section>';
}
function viewHome(){
  const SLOTS=FAN_SLOTS, CENTER_OUT=[3,2,4,1,5,0,6];
  const a=t('h1_a');
  const inStock=it=>it&&+it.s.stock>0;
  const fp=HERO.map(byId).filter(Boolean).slice(0,7);
  const idx=fp.length===7?[0,1,2,3,4,5,6]:CENTER_OUT.slice(0,fp.length);
     const fan=fp.length?'<div class="fan">'+fp.map((it,i)=>{ const f=SLOTS[idx[i]]; return '<div class="fc" data-slot="'+idx[i]+'" data-id="'+esc(it.id)+'" role="button" tabindex="0" aria-label="'+esc(itemTitle(it))+'" style="--dx:'+f[0]+';--dy:'+f[1]+';--r:'+f[2]+'deg;--z:'+f[3]+'">'+itemCover(it,idx[i]===3?1:0)+'</div>'; }).join('')+'</div>':'';
  const hero='<section class="hero">'
    +'<div class="hero-in pad"><h1 class="hero-h1"><span class="sr">'+esc(t('h1_sr'))+'</span><span aria-hidden="true">'+(a?esc(a)+' ':'')+'<span class="flip" id="flipw">'+esc(t(FLIP_WORDS[0]))+'</span><br>'+esc(t('h1_b'))+'</span></h1>'
    +'<a class="btn" style="margin-top:clamp(16px,2vw,26px)" href="#/catalogue">'+t('hero_cta')+'</a></div>'+fan+'</section>';
  const pick=(fn,n=4)=>ITEMS.filter(it=>inStock(it)&&fn(it)).slice(0,n);
  const pop=[];
  SERIES.filter(s=>s.feat&&s.vols.length).forEach(s=>{ const it=s.vols.map(v=>byId(s.k+'-'+v)).find(inStock); if(it) pop.push(it); });
  const seen=new Set(pop.map(x=>x.id));
  const fill=ok=>ITEMS.forEach(it=>{ if(pop.length<4&&inStock(it)&&ok(it)&&!seen.has(it.id)){ pop.push(it); seen.add(it.id); } });
  fill(it=>!isGood(it.s.type)); fill(()=>true);
  const popular=pop.length?pop.slice(0,4):ITEMS.filter(inStock).slice(0,4);
  const popIds=new Set(popular.map(x=>x.id));
  const goodsAll=ITEMS.filter(i=>isGood(i.s.type)&&inStock(i)), goodsFresh=goodsAll.filter(i=>!popIds.has(i.id));
  const pickGoods=(n=4)=>(goodsFresh.length?goodsFresh:goodsAll).slice(0,n);
  const soon=SOON.length?'<section class="sec"><div class="sec-in pad w-lg"><div class="sec-top"><h2 class="sec-h">'+t('sec_soon')+'</h2><a class="lnk" href="#/catalogue?type=manga">'+t('all_manga')+'</a></div><div class="row four">'
    +SOON.map(s=>'<article class="card soon"><div class="c-img">'+cover({title:s.name,vol:null,style:s.style,a:s.a,b:s.b,img:s.img})+'<span class="pillb y">'+t('soon')+'</span></div><div class="c-body"><h3 class="c-t">'+esc(s.name)+'</h3></div></article>').join('')+'</div></div></section>':'';
  if(!ITEMS.length) return hero+marquee()+emptyState();
  return hero+marquee()
   +rowSec('sec_popular',popular,{href:'#/catalogue',tag:'tag_popular',title:'all_popular'})
    +(HOMESEC.promo?rowSec('sec_promo',pick(i=>i.old&&+i.s.stock>0),{href:'#/catalogue?promo=1',tag:'tag_promo',title:'all_promo'}):'')
   +(HOMESEC.manga?rowSec('sec_manga',pick(i=>i.s.type==='manga'),{href:'#/catalogue?type=manga',tag:'tag_manga',title:'all_manga'}):'')
   +(HOMESEC.manhwa?rowSec('sec_manhwa',pick(i=>i.s.type==='manhwa'),{href:'#/catalogue?type=manhwa',tag:'tag_manhwa',title:'all_manhwa'}):'')
   +(HOMESEC.novel?rowSec('sec_novel',pick(i=>i.s.type==='novel'),{href:'#/catalogue?type=novel',tag:'tag_novel',title:'all_novel'}):'')
   +(HOMESEC.goods?rowSec('sec_goods',pickGoods(),{href:'#/catalogue?type=goods',tag:'tag_goods',title:'all_goods'}):'');
}
/* Mot qui se retourne dans le titre du hero */
function startFlip(){
  clearInterval(flipT);
  const el=$('#flipw');
  if(!el||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  let i=0;
  flipT=setInterval(()=>{
    i=(i+1)%FLIP_WORDS.length;
    el.classList.remove('go'); el.classList.add('out');
    setTimeout(()=>{ el.textContent=t(FLIP_WORDS[i]); el.classList.remove('out'); void el.offsetWidth; el.classList.add('go'); },230);
  },2600);
}

/* ---- Catalogue ---- */
function newF(q){
  const f={genre:[],lang:'all',type:'all',series:'all',min:PMIN,max:PMAX,promo:false,sort:'new',q:'',page:1,turl:''};
  if(q.type&&(TYPES.includes(q.type)||q.type==='goods')){ f.type=q.type; f.turl=q.type; }
  if(q.promo==='1') f.promo=true;
  if(q.genre) f.genre=q.genre.split(',').filter(g=>DEMOS.includes(g)||GENRES.includes(g));
  return f;
}
const nrm=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const qHit=(hay,q)=>{ const ws=nrm(q).split(/\s+/).filter(Boolean); if(!ws.length) return true; const n=nrm(hay); return ws.every(w=>n.includes(w)); };
const serHay=(s,extra)=>[extra||'',s.name||'',s.author||'',s.short||'',s.desc||'',s.k||'',s.type||'',t('ty_'+s.type),s.lang||'',s.lang?t('lang_'+s.lang):'',(s.genres||[]).join(' '),(s.genres||[]).map(g=>t('g_'+g)).join(' ')].join(' ');
const itemHay=it=>serHay(it.s,isGood(it.s.type)?itemTitle(it):itemTitle(it)+' \u00b7 tome '+it.vol+' \u00b7 volume '+it.vol);
function filtered(){
  const q=F.q.trim();
  let l=ITEMS.filter(it=>
    (F.type==='all'||it.s.type===F.type||(F.type==='goods'&&isGood(it.s.type)))&&(F.lang==='all'||it.s.lang===F.lang)&&(F.series==='all'||it.s.k===F.series)
    &&(!F.genre.length||F.genre.some(g=>it.s.genres.includes(g)))&&it.price<=F.max&&it.price>=F.min&&(!F.promo||(it.old&&+it.s.stock>0))
    &&(!q||qHit(itemHay(it),q)));
  const inStock=it=>+it.s.stock>0?1:0;
  if(F.sort==='new') l.sort((a,b)=>inStock(b)-inStock(a)||b.order-a.order);
  else if(F.sort==='lo') l.sort((a,b)=>inStock(b)-inStock(a)||a.price-b.price||b.order-a.order);
  else if(F.sort==='hi') l.sort((a,b)=>inStock(b)-inStock(a)||b.price-a.price||b.order-a.order);
  else l.sort((a,b)=>inStock(b)-inStock(a)||itemTitle(a).localeCompare(itemTitle(b)));
  return l;
}
const chip=(k,v,label)=>'<button type="button" class="chip" data-f="'+k+'" data-v="'+v+'" aria-pressed="false">'+esc(label)+'</button>';
function catHead(){
  const ty=F&&F.type, g=ty==='goods'||(ty&&isGood(ty));
  if(!g) return {title:t('cat_title')};
  return {title:ty==='goods'?t('ty_goods'):t('ty_'+ty)};
}
function viewCatalogue(){
  const sortOpts=['new','lo','hi','az'].map(s=>'<option value="'+s+'"'+(F.sort===s?' selected':'')+'>'+t('sort_'+s)+'</option>').join('');
  const serOpts='<option value="all">'+t('all_series')+'</option>'+SERIES.map(s=>'<option value="'+s.k+'"'+(F.series===s.k?' selected':'')+'>'+esc(s.name)+'</option>').join('');
  return '<section class="page pad w-xl"><div class="cat-head"><div><h1 id="chTitle">'+catHead().title+'</h1><p class="sr" aria-live="polite"><b id="ccount"></b></p></div></div>'
   +'<div class="cat-tools"><div class="sbar">'+IC.search+'<input type="search" id="cq" value="'+esc(F.q)+'" placeholder="'+t('cq_ph')+'" aria-label="'+t('cq_ph')+'" autocomplete="off"></div>'
   +'<select class="sel" id="csort" aria-label="'+t('sort_aria')+'">'+sortOpts+'</select></div>'
   +'<div class="fbar">'
   +'<div class="fbar-act"><details class="fpanel" id="fpanel"><summary>'+t('filters')+'<span class="fcount" id="fcount">0</span>'+IC.down+'</summary>'
    +'<div class="fpanel-b">'
     +'<div class="fpanel-h"><b>'+t('filters')+'</b><button class="fclose" type="button" id="fclose" aria-label="'+t('sm_close')+'"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
     +'<div class="fcol">'
      +'<div><h3 class="fg-t">'+t('genre')+'</h3><div class="chips">'+DEMOS.map(g=>chip('genre',g,t('g_'+g))).join('')+GENRES.map(g=>chip('genre',g,t('g_'+g))).join('')+'</div></div>'
     +'</div>'
     +'<div class="fcol">'
      +'<div><h3 class="fg-t">'+t('language')+'</h3><div class="chips">'+chip('lang','all',t('all'))+['en','fr','ar'].map(l=>chip('lang',l,t('lang_'+l))).join('')+'</div></div>'
      +'<div><h3 class="fg-t">'+t('price')+'</h3><div class="rng2"><div class="rng-vals"><label class="rngf"><input id="rmin" type="number" inputmode="numeric" min="'+PMIN+'" max="'+PMAX+'" step="100" value="'+F.min+'" aria-label="'+t('price')+' min"><span>'+t('cur')+'</span></label><span class="rng-sep">\u2013</span><label class="rngf"><input id="rmax" type="number" inputmode="numeric" min="'+PMIN+'" max="'+PMAX+'" step="100" value="'+F.max+'" aria-label="'+t('up_to')+'"><span>'+t('cur')+'</span></label></div></div></div>'
      +'<div><h3 class="fg-t">'+t('series')+'</h3><select class="sel" style="width:100%" id="cseries" aria-label="'+t('series')+'">'+serOpts+'</select></div>'
     +'</div>'
    +'</div></details>'
   +'<button class="fclear" type="button" id="freset">'+t('reset')+'</button></div></div>'
   +'<div class="cat-body"><div class="grid" id="cgrid"></div><div class="more" id="cmoreW"><button class="btn soft" type="button" id="cmore">'+t('load_more')+'</button></div></div>'
   +'</section>';
}
/* Aucun produit (serveur injoignable et pas de cache) : état vide propre. */
function emptyCat(){
  return '<section class="page pad w-xl"><div class="cat-head"><div><h1>'+esc(catHead().title)+'</h1></div></div>'+emptyState()+'</section>';
}
function activeChips(){
  const a=[];
  F.genre.forEach(g=>a.push({k:'genre',v:g,l:t('g_'+g)}));
  if(F.lang!=='all') a.push({k:'lang',v:F.lang,l:t('lang_'+F.lang)});
  if(F.type!=='all'&&F.type!==F.turl) a.push({k:'type',v:F.type,l:t('ty_'+F.type)});
  if(F.series!=='all'){ const s=SERIES.find(x=>x.k===F.series); a.push({k:'series',v:F.series,l:s?s.name:F.series}); }
  if(F.promo) a.push({k:'promo',v:'1',l:t('promo_only')});
  if(F.min>PMIN) a.push({k:'min',v:String(F.min),l:t('price')+' min : '+fmt(F.min)});
  if(F.max<PMAX) a.push({k:'max',v:String(F.max),l:t('up_to')+' '+fmt(F.max)});
  return a;
}
function syncCat(){
  const list=filtered(), shown=list.slice(0,F.page*PAGE);
  { const h=catHead(), ti=$('#chTitle');
    if(ti) ti.textContent=h.title; }
  $('#ccount').textContent='('+list.length+' '+t('found')+')';
  $$('[data-f]').forEach(b=>{
    const k=b.dataset.f,v=b.dataset.v; let on;
    if(k==='genre') on=v==='all'?F.genre.length===0:F.genre.includes(v);
    else if(k==='promo') on=F.promo; else on=F[k]===v;
    b.setAttribute(k==='promo'?'aria-checked':'aria-pressed',String(on));
  });
  $('#cgrid').innerHTML=shown.length?shown.map(card).join(''):'<div class="empty" style="grid-column:1/-1"><h2>'+t('no_res')+'</h2><button class="btn ghost" type="button" id="creset2">'+t('reset')+'</button></div>';
  $('#cmoreW').hidden=shown.length>=list.length;
  const v1=$('#rmin'), v2=$('#rmax');
  if(v1&&v2){ v1.value=F.min; v2.value=F.max; }
  const ac=activeChips(), fc=$('#fcount'), fp=$('#fpanel');
  if(fc) fc.textContent=ac.length;
  if(fp) fp.classList.toggle('has',ac.length>0);
}


/* ---- Produit ---- */
function viewProduct(id){
  const it=byId(id); if(!it) return viewHome();
  const shuf=a=>a.slice().sort(()=>Math.random()-0.5), ok=x=>+x.s.stock>0;
  let more=MORE_CACHE[it.id];
  if(!more){
    more=shuf(ITEMS.filter(x=>x.s===it.s&&x!==it&&ok(x))).slice(0,4);
    if(more.length<4) more=more.concat(shuf(ITEMS.filter(x=>x!==it&&x.s!==it.s&&ok(x)))).slice(0,4);
    if(more.length<4) more=more.concat(shuf(ITEMS.filter(x=>x!==it&&!ok(x)))).slice(0,4);
    MORE_CACHE[it.id]=more;
  }
  const fav=favs.includes(it.id), gl=it.s.genres.map(g=>t('g_'+g)).join(', ');
  const stock=Math.max(0,+it.s.stock||0), oos=stock<=0;
  const max=oos?1:stock;
  const stockLine=oos?esc(t('oos')):esc(t('stock_msg',{n:stock}));
  const sheet='<dl>'+(isGood(it.s.type)?'':'<dt>'+t('p_lang')+'</dt><dd>'+t('lang_'+it.s.lang)+'</dd>')+'<dt>'+t('p_type')+'</dt><dd>'+t('ty_'+it.s.type)+'</dd>'+(isGood(it.s.type)?'':'<dt>'+t('p_genre')+'</dt><dd>'+esc(gl)+'</dd>')+(it.s.author?'<dt>'+t('p_author')+'</dt><dd>'+esc(it.s.author)+'</dd>':'')+'<dt>'+t('unit_price')+'</dt><dd>'+fmt(it.price)+'</dd><dt>'+t('stock_lbl')+'</dt><dd'+(oos?' style="color:#c0392b;font-weight:700"':'')+'>'+stockLine+'</dd></dl>';
  const qtyG=oos?'':'<div class="qty" role="group" aria-label="'+t('p_qty')+'"><button type="button" data-pq="-" aria-label="'+t('qty_less')+'">\u2212</button><output id="pdQty">1</output><button type="button" data-pq="+" aria-label="'+t('qty_more')+'">+</button></div>';
  const addBtn=oos
    ?'<button class="btn atc" type="button" id="pdAdd" disabled aria-disabled="true"><span class="atc-i">'+IC.cart+'</span><span class="atc-l">'+t('oos')+'</span></button>'
    :'<button class="btn atc" type="button" id="pdAdd" data-add="'+it.id+'" data-price="'+it.price+'" data-max="'+max+'"><span class="atc-i">'+IC.cart+'</span><span class="atc-l">'+t('p_add')+' \u2014 '+fmt(it.price)+'</span><span class="atc-ok" aria-hidden="true">'+ICK+t('p_added')+'</span></button>';
  return '<section class="page pad w-lg">'
   +'<div class="pd"><div class="pd-c">'+itemCover(it,1,900)+'</div><div><p class="c-ser">'+esc(serTag(it))+'</p><h1>'+esc(itemTitle(it))+'</h1>'
   +'<p class="pr">'+(it.old?'<s>'+fmt(it.old)+'</s>':'')+'<b>'+fmt(it.price)+'</b></p>'
   +'<p class="hint" style="margin:2px 0 10px'+(oos?';color:#c0392b;font-weight:700':'')+'">'+stockLine+'</p>'
   +'<div class="acts">'
   +qtyG
   +addBtn
   +'<button class="rb fv" type="button" style="width:54px;height:54px" data-fav="'+it.id+'" aria-pressed="'+fav+'" aria-label="'+t('p_fav')+'">'+IC.heart+'</button>'
   +'</div>'
   +'<div class="pd-tabs" role="tablist">'
   +'<button class="pd-tab" type="button" role="tab" id="pdt-s" aria-selected="true" aria-controls="pdsyn">'+t('p_syn')+'</button>'
   +'<button class="pd-tab" type="button" role="tab" id="pdt-t" aria-selected="false" aria-controls="pdsheet">'+t('p_sheet')+'</button>'
   +'</div>'
   +'<div class="pd-panel" role="tabpanel" id="pdsyn" aria-labelledby="pdt-s"><p class="pd-desc">'+(it.s.desc?esc(it.s.desc).replace(/\n/g,'<br>'):t('p_nod'))+'</p></div>'
   +'<div class="pd-panel" role="tabpanel" id="pdsheet" aria-labelledby="pdt-t" hidden>'+sheet+'</div>'
   +'</div></div>'
   +(more.length?'<h2 class="sec-h more-h">'+t(more.every(x=>x.s===it.s)?'p_more':'p_also')+'</h2><div class="grid mini">'+more.map(card).join('')+'</div>':'')+'</section>';
}

/* ---- Panier ---- */
const wilOpts=sel=>'<option value="">'+t('choose_wilaya')+'</option>'+WILAYAS.map((w,i)=>'<option value="'+(i+1)+'"'+(String(i+1)===String(sel)?' selected':'')+'>'+(i+1)+' - '+esc(w)+'</option>').join('');
function viewCart(){
  const ids=Object.keys(cart);
  if(!ids.length) return '<section class="page pad w-lg"><h1>'+t('cart_title')+'</h1><hr class="rule"><div class="empty"><span class="big"><svg viewBox="0 0 24 24" style="fill:none">'+IC.cart.replace(/<\/?svg[^>]*>/g,'')+'</svg></span><h2>'+t('cart_empty')+'</h2><p>'+t('cart_empty_d')+'</p><a class="btn" href="#/catalogue">'+t('browse_cat')+'</a></div></section>';
  const lines=ids.map(id=>{
    const it=byId(id), ti=itemTitle(it);
    return '<div class="ln"><span class="th">'+itemCover(it)+'</span><div><p class="ser">'+esc(serTag(it))+'</p><p class="tt">'+esc(ti)+'</p><p class="up">'+t('unit_price')+' : '+fmt(it.price)+'</p></div>'
     +'<div class="qty" role="group" aria-label="'+esc(ti)+'"><button type="button" data-dec="'+id+'" aria-label="'+t('qty_less')+'">\u2212</button><output>'+cart[id]+'</output><button type="button" data-inc="'+id+'" aria-label="'+t('qty_more')+'">+</button></div>'
     +'<p class="lp">'+fmt(it.price*cart[id])+'</p><button class="tr" type="button" data-rm="'+id+'" aria-label="'+t('remove')+' : '+esc(ti)+'">'+IC.trash+'</button></div>';
  }).join('');
  return '<section class="page pad w-lg"><h1>'+t('cart_title')+'</h1><hr class="rule"><div class="two"><div class="panel">'+lines+'</div>'
   +'<aside class="panel sumb"><h2>'+t('summary')+'</h2><p class="lab">'+IC.pin+t('est_ship')+'</p><select class="sel" id="cwil" aria-label="'+t('f_wilaya')+'">'+wilOpts(wilaya)+'</select>'
   +'<div class="rates"><h3>'+t('est_rates')+'</h3><div><span>'+IC.truck+t('ship_home')+'</span><b data-sh="home">'+fmt(shipFor('home'))+'</b></div><div><span>'+IC.shop+t('ship_desk')+'</span><b data-sh="stopdesk">'+fmt(shipFor('stopdesk'))+'</b></div></div>'
   +'<div class="trow"><span>'+t('prod_total')+'</span><b>'+fmt(cartSum())+'</b></div><a class="btn block" href="#/checkout">'+t('place_order')+'</a><p class="fine">'+t('ship_note')+'</p></aside></div></section>';
}

/* ---- Commande ---- */
function viewCheckout(ok){
  if(ok) return '<section class="page pad w-lg"><div class="panel ok-box"><span class="ok-ic"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg></span><h2>'+t('ok_t')+'</h2><p>'+t('ok_d')+'</p><div class="ok-acts"><a class="btn" href="#/">'+t('ok_home')+'</a><a class="btn ghost" href="#/catalogue">'+t('browse_cat')+'</a></div></div></section>';
  if(!cartCount()) return viewCart();
  const lines=Object.keys(cart).map(id=>{const it=byId(id);return '<div class="co-line"><span class="th">'+itemCover(it)+'</span><span class="lt"><b>'+esc(itemTitle(it))+'</b><small>'+t('unit_price')+' : '+fmt(it.price)+' \u00d7 '+cart[id]+'</small></span><b class="lp">'+fmt(it.price*cart[id])+'</b></div>';}).join('');
  return '<section class="page pad w-lg">'
   +'<a class="co-back" href="#/cart">'+t('co_back')+'</a>'
   +'<h1 class="co-h1">'+t('co_fin')+'</h1>'
   +'<div class="two">'
   +'<form class="panel" id="order" novalidate style="padding:26px">'
     +'<h2 class="co-h2">'+t('co_info')+'</h2>'
     +'<div class="fld"><label for="f-name">'+t('f_name')+' <span class="req">*</span></label><input id="f-name" autocomplete="name" placeholder="Ex : Yacine Benali" value="'+esc(form.name)+'" aria-describedby="e-name"><p class="err" id="e-name" hidden></p></div>'
     +'<div class="fld"><label for="f-phone">'+t('f_phone')+' <span class="req">*</span></label><input id="f-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ex : 0550123456" value="'+esc(form.phone)+'" aria-describedby="e-phone"><p class="err" id="e-phone" hidden></p></div>'
     +'<div class="co-2">'
       +'<div class="fld"><label for="f-wil">'+t('f_wilaya')+' <span class="req">*</span></label><select id="f-wil" aria-describedby="e-wil">'+wilOpts(wilaya)+'</select><p class="err" id="e-wil" hidden></p></div>'
       +'<div class="fld"><label for="f-com">'+t('f_com')+' <span class="req">*</span></label><input id="f-com" autocomplete="address-level2" placeholder="Ex : El Harrach" value="'+esc(form.com)+'" aria-describedby="e-com"><p class="err" id="e-com" hidden></p></div>'
     +'</div>'
      +'<fieldset><legend class="co-legend">'+t('ship_method')+'</legend>'
        +'<div class="ship-cards">'
          +'<label class="ship-card"><input type="radio" name="ship" value="home"'+(shipM==='home'?' checked':'')+'><span class="ship-card-txt"><span class="ship-card-title">'+t('ship_home')+'</span><span class="ship-card-sub">'+t('ship_home_sub')+'</span></span><b data-sh="home">'+fmt(shipFor('home'))+'</b></label>'
          +'<label class="ship-card"><input type="radio" name="ship" value="stopdesk"'+(shipM==='stopdesk'?' checked':'')+'><span class="ship-card-txt"><span class="ship-card-title">'+t('ship_desk')+'</span><span class="ship-card-sub">'+t('ship_desk_sub')+'</span></span><b data-sh="stopdesk">'+fmt(shipFor('stopdesk'))+'</b></label>'
        +'</div>'
      +'</fieldset>'
     +'<div class="fld"><label for="f-addr">'+t('f_addr')+' <span class="req">*</span></label><input id="f-addr" autocomplete="street-address" placeholder="Ex : Rue 12, bâtiment 4, 3e étage…" value="'+esc(form.addr)+'" aria-describedby="e-addr"><p class="err" id="e-addr" hidden></p></div>'
     +'<div class="fld" style="margin-bottom:0"><label for="f-notes">'+t('co_notes')+'</label><textarea id="f-notes" placeholder="'+t('f_notes_ph')+'"></textarea></div>'
   +'</form>'
   +'<aside class="panel sumb">'
     +'<h2>'+t('co_order')+'</h2>'
     +lines
     +'<div class="trow" style="margin-top:14px"><span>'+t('co_sub')+'</span><b>'+fmt(cartSum())+'</b></div>'
     +'<div class="trow"><span>'+t('ship_cost')+'</span><b id="ckShip">'+fmt(shipCost())+'</b></div>'
     +'<div class="trow big"><span>'+t('total')+'</span><b id="ckTot">'+fmt(cartSum()+shipCost())+'</b></div>'
      +'<label class="co-rem"><input type="checkbox" id="f-rem"'+(hasSavedForm()?' checked':'')+'><span>'+t('co_remember')+'</span></label>'
      +(TS_SITE?'<div class="co-ts" style="margin:14px 0 6px"><p style="font-size:13px;margin:0 0 8px">'+t('co_captcha')+'</p><div id="cf-ts" style="min-height:66px"></div><p class="err" id="cf-ts-err" hidden></p></div>':'')
      +'<button class="btn block" type="submit" form="order">'+t('confirm')+'</button>'
   +'</aside>'
   +'</div></section>';
}
function setErr(id,msg){ const i=$('#'+(id==='wil'?'f-wil':'f-'+id)),e=$('#e-'+id); if(msg){e.textContent=msg;e.hidden=false;i.setAttribute('aria-invalid','true');}else{e.hidden=true;i.removeAttribute('aria-invalid');} return !msg; }
/* ---- Turnstile (vérification anti-robot) ---- */
let tsWidget=null, tsLoading=null;
function loadTurnstile(){
  if(window.turnstile) return Promise.resolve(window.turnstile);
  if(tsLoading) return tsLoading;
  tsLoading=new Promise((res,rej)=>{
    const s=document.createElement('script');
    s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async=true; s.defer=true;
    s.onload=()=>window.turnstile?res(window.turnstile):rej(new Error('turnstile'));
    s.onerror=()=>{ tsLoading=null; rej(new Error('turnstile')); };
    document.head.appendChild(s);
  });
  return tsLoading;
}
async function mountTurnstile(){
  const box=$('#cf-ts'); if(!box||!TS_SITE) return;
  try{
    const ts=await loadTurnstile(); if(!ts||!$('#cf-ts')) return;
    if(tsWidget!=null){ try{ ts.remove(tsWidget); }catch(e){} tsWidget=null; }
    box.innerHTML='';
    tsWidget=ts.render(box,{sitekey:TS_SITE,theme:'light',language:lang==='ar'?'ar':'fr'});
  }catch(e){}
}
function tsToken(){ const el=document.querySelector('input[name="cf-turnstile-response"]'); return el?String(el.value||''):''; }
function resetTurnstile(){ if(tsWidget!=null&&window.turnstile){ try{ window.turnstile.reset(tsWidget); }catch(e){} } }
function tsError(msg){ const e=$('#cf-ts-err'); if(e){ e.textContent=msg; e.hidden=false; } toast(msg); }
let ordBusy=false;
async function submitOrder(){
  if(ordBusy) return;
  const name=$('#f-name').value.trim(), phone=$('#f-phone').value.replace(/[\s.\-()]/g,'').replace(/^(\+213|00213)/,'0'), wil=$('#f-wil').value, com=$('#f-com').value.trim(), addr=$('#f-addr').value.trim(), notes=$('#f-notes').value.trim();
  form.name=name; form.phone=$('#f-phone').value; form.com=com; form.addr=addr;
  const a=setErr('name',name.length<3?t('err_name'):''),
        b=setErr('phone',/^0[567]\d{8}$/.test(phone)?'':t('err_phone')),
        c=setErr('wil',wil?'':t('err_wilaya')),
        d=setErr('com',com.length<2?t('err_com'):''),
        e=setErr('addr',addr.length<5?t('err_addr'):'');
  if(!(a&&b&&c&&d&&e)){ $(!a?'#f-name':!b?'#f-phone':!c?'#f-wil':!d?'#f-com':'#f-addr').focus(); return; }
  const tsTok=tsToken();
  if(TS_SITE&&!tsTok){ tsError(t('co_captcha')); resetTurnstile(); return; }
  try{ if($('#f-rem').checked) localStorage.setItem('rs_checkout_form',JSON.stringify({name:form.name,phone:form.phone,wil:wilaya,com:com,addr:form.addr})); else localStorage.removeItem('rs_checkout_form'); }catch(x){}

  const ref='CMD-'+Date.now().toString(36).toUpperCase().slice(-6)+Math.random().toString(36).slice(2,4).toUpperCase();
  const lines=Object.keys(cart).map(id=>{ const it=byId(id); return {id,k:it.s.k,title:itemTitle(it),qty:cart[id],price:it.price,img:it.s.img||'',style:it.s.style,a:it.s.a,b:it.s.b,vol:it.vol,short:it.s.short||it.s.name,author:it.s.author||''}; });
  const sub=cartSum(), sc=shipCost(), tot=sub+sc;
  const order={id:ref,date:new Date().toISOString(),name,phone,wil:wilName(wil),com,addr,notes,ship:shipM,shipCost:sc,sub,total:tot,status:'new',lines};
  ordBusy=true;
  const sb=document.querySelector('button[form="order"]'); if(sb) sb.disabled=true;
  let srv=null;
  try{
    srv=await apiReq('/api/orders',{method:'POST',timeout:10000,body:{ref,name,phone,wilaya:order.wil,com,addr,notes,shipMethod:shipM,lines,turnstileToken:tsTok}});
  }catch(x){
    if(x&&x.status===409){
      ordBusy=false; if(sb) sb.disabled=false;
      toast((x.body&&x.body.error)||t('oos_msg'));
      resetTurnstile();
      refreshStock(true);
      return;
    }
    if(x&&x.status){
      /* Le serveur a répondu mais a refusé la commande : ne jamais l'afficher
         comme enregistrée. */
      ordBusy=false; if(sb) sb.disabled=false;
      resetTurnstile();
      toast((x.body&&x.body.error)||'La commande n\u2019a pas pu être enregistrée. Réessaie.');
      return;
    }
    srv=null;
  }
  if(srv&&srv.id){
    order._srvId=srv.id;
    if(srv.subTotal!=null) order.sub=Number(srv.subTotal);
    if(srv.shipCost!=null) order.shipCost=Number(srv.shipCost);
    if(srv.total!=null) order.total=Number(srv.total);
    if(srv.wa_url) order.wa_url=srv.wa_url;
  } else order._pending=true;
  orders.unshift(order); saveOrders();
  cart={}; save(); updateHdr(); ordBusy=false;
  refreshStock(false);
  $('#app').innerHTML=viewCheckout(true); window.scrollTo(0,0);
  if(!srv) toast('Commande enregistrée — serveur injoignable, envoi en attente');
}
async function pushPendingOrders(){
  const pend=orders.filter(o=>o._pending&&!o._srvId);
  if(!pend.length) return;
  for(const o of pend){
    try{
      const r=await apiReq('/api/orders',{method:'POST',timeout:10000,body:{ref:o.id,name:o.name,phone:o.phone,wilaya:o.wil,com:o.com||'',addr:o.addr||'',notes:o.notes||'',shipMethod:o.ship,lines:o.lines}});
      if(r&&r.id){
        o._srvId=r.id; o._pending=false;
        if(r.subTotal!=null) o.sub=Number(r.subTotal);
        if(r.shipCost!=null) o.shipCost=Number(r.shipCost);
        if(r.total!=null) o.total=Number(r.total);
        if(r.wa_url) o.wa_url=r.wa_url;
      }
    }catch(x){
      if(x&&x.status===409){ o._pending=false; break; }
      break;
    }
  }
  saveOrders();
}

function viewNotFound(){
  return '<section class="page pad w-lg"><div class="empty"><span class="big"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg></span><h2>Page introuvable</h2><p>La page demandée n\u2019existe pas ou n\u2019est plus disponible.</p><a class="btn" href="#/">Retour à l\u2019accueil</a></div></section>';
}

/* ---- Favoris / Livraison ---- */
function viewFavs(){
  const head='<h1>'+t('fav_title')+'</h1><p class="sub">'+t('fav_sub',{n:favs.length})+'</p><hr class="rule">';
  if(!favs.length) return '<section class="page pad w-lg">'+head+'<div class="empty"><span class="big"><svg viewBox="0 0 24 24">'+IC.heart.replace(/<\/?svg[^>]*>/g,'')+'</svg></span><h2>'+t('fav_empty')+'</h2><p>'+t('fav_empty_d')+'</p><a class="btn" href="#/catalogue?type=manga">'+t('browse_manga')+'</a></div></section>';
  return '<section class="page pad w-xl">'+head+'<div class="grid">'+favs.map(id=>card(byId(id))).join('')+'</div></section>';
}
function viewShipping(){
  const st=[['s1t','s1d'],['s2t','s2d'],['s3t','s3d']];
  return '<section class="page pad w-lg"><h1>'+t('sh_title')+'</h1><hr class="rule"><div class="steps">'
   +st.map((s,i)=>'<button class="flip-c" type="button" data-flip aria-pressed="false"><span class="flip-in"><span class="face f"><span class="num">'+(i+1)+'</span><span class="ft">'+t(s[0])+'</span></span><span class="face b"><span class="fb">'+t(s[1])+'</span></span></span></button>').join('')+'</div>'
   +'<h2 class="sec-h" style="margin:56px 0 24px;font-size:clamp(22px,3vw,34px)">'+t('sh_rates')+'</h2>'
   +'<div class="plans"><div class="plan hot"><span class="pl">'+IC.truck+t('ship_home')+'</span><b>'+fromP(SHIP.home)+'</b></div><div class="plan"><span class="pl">'+IC.shop+t('ship_desk')+'</span><b>'+fromP(SHIP.stopdesk)+'</b></div></div></section>';
}

/* ---- Pied de page ---- */
function renderFoot(){
  $('#foot').innerHTML='<div class="foot-in pad w-xl"><div><a class="logo" href="#/"><img src="/logo.png" alt="" width="72" height="72"><span class="logo-t">'+STORE.name+'</span></a><p class="tag">'+t('foot_tag')+'</p></div>'
   +'<div><h4>'+t('f_shop')+'</h4><ul><li><a href="#/catalogue">'+t('f_all')+'</a></li><li><a href="#/catalogue?genre=shonen">Shonen</a></li><li><a href="#/catalogue?genre=seinen">Seinen</a></li><li><a href="#/catalogue?type=goods">'+t('ty_goods')+'</a></li><li><a href="#/catalogue?promo=1">'+t('f_promos')+'</a></li></ul></div>'
   +'<div><h4>'+t('f_help')+'</h4><ul><li><a href="#/shipping">'+t('f_ship')+'</a></li><li><a href="https://wa.me/'+STORE.whatsapp+'" target="_blank" rel="noopener">'+t('f_contact')+'</a></li></ul></div>'
   +'<div><h4>'+t('f_join')+'</h4><div class="soc"><a class="rb" href="'+STORE.instagram+'" target="_blank" rel="noopener" aria-label="Instagram">'+IC.insta+'</a><a class="rb" href="https://wa.me/'+STORE.whatsapp+'" target="_blank" rel="noopener" aria-label="WhatsApp">'+IC.wa+'</a></div></div></div>'
   +'<div class="foot-b pad w-xl"><a class="copy-lnk" href="#/admin">\u00a9 '+new Date().getFullYear()+' '+esc(STORE.name)+'. '+t('f_copy')+'</a></div>';
}

/* ================= ADMIN ================= */
let admOK=false; try{ admOK=sessionStorage.getItem('rs_admin')==='1'&&!!apiTok(); }catch(x){}
let ordSynced=false;
function mapSrvOrder(o){
  return { _srvId:o.id, id:o.ref||o.id, date:o.created_at||o.date, name:o.name, phone:o.phone, wil:o.wilaya, com:o.com||'', addr:o.addr||'', notes:o.notes||'', ship:o.ship_method, shipCost:Number(o.ship_cost)||0, sub:Number(o.sub_total)||0, total:Number(o.total)||0, status:o.status||'new', lines:Array.isArray(o.lines)?o.lines:[], carrier:o.carrier||'', tracking:o.tracking||'', tracking_status:o.tracking_status||'', label_url:o.label_url||'' };
}
async function syncOrders(){
  const tok=apiTok(); if(!tok) return;
  try{
    const rows=await apiReq('/api/orders?limit=500',{auth:true});
    if(!Array.isArray(rows)) return;
    const mapped=rows.map(mapSrvOrder);
    const seen={}; mapped.forEach(o=>{ seen[o.id]=1; });
    orders=mapped.concat(orders.filter(o=>!seen[o.id]&&!o._srvId));
    saveOrders();
  }catch(x){}
}
const AD={q:'',type:'all',stock:'all',ost:'all',sel:{},ptype:'all'};
let CARR=null, CARR_P=null, PX=null, MOV=null, MOV_K='', amO='';
function ensureCarr(){
  if(CARR) return Promise.resolve(CARR);
  if(!CARR_P) CARR_P=apiReq('/api/orders/carriers',{auth:true,timeout:12000})
    .then(d=>{ CARR={yalidine:!!(d&&d.yalidine),zr:!!(d&&d.zr),anderson:!!(d&&d.anderson)}; return CARR; })
    .catch(()=>{ CARR={yalidine:false,zr:false,anderson:false}; return CARR; });
  return CARR_P;
}
const STAT={new:'Nouvelle',confirmed:'Confirmée',shipped:'Expédiée',delivered:'Livrée',cancelled:'Annulée',returned:'Retournée'};
const fmtA=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0DA';
const glab=g=>I18N.fr['g_'+g]||g;
const intl=p=>'213'+String(p).replace(/^0/,'');
const fdate=d=>{ try{ return new Date(d).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}); }catch(x){ return String(d); } };
const LOGO='<img src="/logo.png" alt="" width="40" height="40">';
const ICA={
  dash:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
  box:'<svg viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/></svg>',
  tag:'<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bag:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  out:'<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  moon:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7.2 7.2 0 0 0 9.8 9.8z"/></svg>',
  sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.3"/><path d="M12 2.5v2.6M12 18.9v2.6M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12h2.6M18.9 12h2.6M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>',
  hist:'<svg viewBox="0 0 24 24"><path d="M3.2 12a8.8 8.8 0 1 0 2.6-6.2L3 8.5"/><path d="M3 3.5V9h5.5"/><path d="M12 7.5V12l3.4 2"/></svg>'
};

/* ---- Données : sauvegarde / utilitaires ---- */
function persist(){
  try{
    localStorage.setItem('rs_data',JSON.stringify({seeded:DEF.series.map(x=>x.k),series:SERIES,soon:SOON,homesec:HOMESEC,hero:HERO,store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk}}));
    return true;
  }catch(x){ toast('Stockage plein : utilise des images plus petites ou des liens.'); return false; }
}
function saveOrders(){ try{ localStorage.setItem('rs_orders',JSON.stringify(orders)); }catch(x){} }
function download(name,text,type){
  const b=new Blob([text],{type}), u=URL.createObjectURL(b), a=document.createElement('a');
  a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),1500);
}
function readImage(file,maxW,type){
  return new Promise((res,rej)=>{
    const fr=new FileReader(); fr.onerror=rej;
    fr.onload=()=>{
      const im=new Image(); im.onerror=rej;
      im.onload=()=>{
        const sc=Math.min(1,maxW/im.width), c=document.createElement('canvas');
        c.width=Math.max(1,Math.round(im.width*sc)); c.height=Math.max(1,Math.round(im.height*sc));
        const g=c.getContext('2d');
        if(type==='image/jpeg'){ g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); }
        g.drawImage(im,0,0,c.width,c.height);
        res(c.toDataURL(type,.82));
      };
      im.src=fr.result;
    };
    fr.readAsDataURL(file);
  });
}
/* Téléverse l'image (compressée côté navigateur) vers /api/upload (Cloudinary).
   Repli sur l'URL locale uniquement si le serveur refuse, pour ne jamais bloquer
   l'admin. */
async function uploadImage(file,maxW,type){
  const dataUrl=await readImage(file,maxW,type);
  try{
    const blob=await (await fetch(dataUrl)).blob();
    const ext=blob.type==='image/webp'?'webp':blob.type==='image/png'?'png':'jpg';
    const base=(file.name||'image').replace(/\.[^.]+$/,'').replace(/[^a-zA-Z0-9-_]/g,'-').slice(0,60)||'image';
    const fd=new FormData(); fd.append('image',blob,base+'.'+ext);
    const r=await fetch(API_BASE+'/api/upload',{method:'POST',headers:{authorization:'Bearer '+apiTok()},body:fd});
    const j=await r.json().catch(()=>null);
    if(!r.ok||!j||!j.url) throw new Error((j&&j.error)||'Téléversement impossible');
    return j.url;
  }catch(x){
    console.warn('[upload] Cloudinary indisponible, repli local :',x&&x.message);
    return dataUrl;
  }
}
function parseVols(str){
  const set={};
  String(str).split(/[,;\s]+/).forEach(tok=>{
    const m=tok.match(/^(\d{1,4})(?:-(\d{1,4}))?$/); if(!m) return;
    let a=+m[1], b=m[2]?+m[2]:a; if(b<a){ const x=a; a=b; b=x; } if(b-a>500) b=a+500;
    for(let i=a;i<=b;i++) if(i>0) set[i]=1;
  });
  return Object.keys(set).map(Number).sort((x,y)=>y-x);
}
function volsTxt(v){
  const a=v.slice().sort((x,y)=>x-y), out=[]; let i=0;
  while(i<a.length){ let j=i; while(j+1<a.length&&a[j+1]===a[j]+1) j++; out.push(j>i?a[i]+'-'+a[j]:String(a[i])); i=j+1; }
  return out.join(', ');
}
const serThumb=s=>'<span class="th">'+cover({title:s.short||s.name||'?',explicit:!!s.short,vol:s.vols[0],style:s.style,a:s.a,b:s.b,img:s.img,w:120})+'</span>';
const fld=(id,label,inner,hint)=>'<div class="fld"><label for="'+id+'">'+label+'</label>'+inner+(hint?'<p class="hint">'+hint+'</p>':'')+'</div>';

/* ---- Fenêtres modales ---- */
let amCb=null, amLast=null;
function amOpen(html){
  amLast=document.activeElement; $('#amBox').innerHTML=html; $('#am').hidden=false; setInert(true);
  const f=$('#amBox input:not([type=hidden]):not(.sr),#amBox select,#amBox button'); if(f) f.focus();
}
function amClose(){ $('#am').hidden=true; $('#amBox').innerHTML=''; amCb=null; setInert(false); if(amLast&&amLast.focus){ try{ amLast.focus(); }catch(x){} } }
function amConfirm(title,msg,label,cb){
  amCb=cb;
  amOpen('<h2 class="am-h">'+esc(title)+'</h2><p class="am-p">'+esc(msg)+'</p><div class="am-act"><button class="btn ghost sm" type="button" data-a="am-x">Annuler</button><button class="btn danger sm" type="button" data-a="am-ok">'+esc(label)+'</button></div>');
}

/* ---- Coque + routes ---- */
function admLogin(){
  return '<div class="lg" dir="ltr" lang="fr"><form class="panel" id="lg" novalidate><h1 class="a-h">Administration</h1><p class="a-sub">Entre le mot de passe pour continuer.</p>'
   +'<div class="fld" style="margin-top:14px"><label for="lg-p">Mot de passe</label><input id="lg-p" type="password" autocomplete="current-password" aria-describedby="lg-e"><p class="err" id="lg-e" role="alert" hidden>Mot de passe incorrect.</p></div>'
   +'<button class="btn block" type="submit">Se connecter</button><a class="lnk" href="#/">Retour à la boutique</a></form></div>';
}
function admShell(key,inner){
  const nn=orders.filter(o=>o.status==='new').length;
  const N=[['dash','Tableau de bord','/admin',ICA.dash],['products','Produits','/admin/products',ICA.box],['promos','Promotions','/admin/promos',ICA.tag],['soon','Sections d\u2019accueil','/admin/soon',ICA.clock],['orders','Commandes','/admin/orders',ICA.bag],['movements','Mouvements','/admin/movements',ICA.hist],['settings','Paramètres','/admin/settings',IC.filter]];
  return '<div class="adm-shell" dir="ltr" lang="fr"><aside class="sidebar">'
   +'<a class="profile" href="#/admin" aria-label="Administration"><span class="avatar">'+LOGO+'</span><span class="details"><p class="name">'+esc(STORE.name)+'</p><p class="role">Admin</p></span></a>'
   +'<div class="scry" data-state="closed"><div class="scry-field"><div class="scry-pane"><input type="text" id="admQ" placeholder="Rechercher" aria-label="Rechercher dans le menu" autocomplete="off"></div></div><button class="scry-btn" type="button" aria-label="Rechercher" aria-expanded="false"><span class="scry-i s">'+IC.search+'</span><span class="scry-i x"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span></button></div>'
   +'<nav aria-label="Administration">'+N.map(n=>'<a class="item" data-lbl="'+esc(n[1].toLowerCase())+'" href="#'+n[2]+'"'+(n[0]===key?' aria-current="page"':'')+'><span class="ic">'+n[3]+'</span><span class="lbl">'+n[1]+'</span>'+(n[0]==='orders'&&nn?'<span class="badge">'+nn+'</span>':'')+'</a>').join('')+'</nav>'
   +'<div class="actions">'
     +'<a class="action" href="#/" aria-label="Voir la boutique" title="Voir la boutique"><span class="ic">'+IC.shop+'</span></a>'
     +'<button class="action" type="button" data-a="logout" aria-label="Déconnexion" title="Déconnexion"><span class="ic">'+ICA.out+'</span></button>'
   +'</div></aside>'
   +'<section class="adm-main">'+inner+'</section></div>';
}
function admView(p){
  if(!admOK) return admLogin();
  if(p==='/admin/products') return admShell('products',admProducts());
  if(p==='/admin/new') return admShell('products',admNewChoose());
  if(p==='/admin/new/book') return admShell('products',admSeriesForm(null,'book'));
  if(p==='/admin/new/goods') return admShell('products',admSeriesForm(null,'goods'));
  if(p.indexOf('/admin/edit/')===0){
    const s=SERIES.find(x=>x.k===p.slice(12));
    return admShell('products',s?admSeriesForm(s):'<div class="empty"><h2>Série introuvable</h2><a class="btn" href="#/admin/products">Retour aux produits</a></div>');
  }
  if(p==='/admin/promos') return admShell('promos',admPromos());
  if(p==='/admin/soon') return admShell('soon',admHomeSec());
  if(p==='/admin/orders') return admShell('orders',admOrders());
  if(p==='/admin/movements') return admShell('movements',admMovements());
  if(p==='/admin/settings') return admShell('settings',admSettings());
  return admShell('dash',admDash());
}

/* ---- Tableau de bord ---- */
function admDash(){
  const act=orders.filter(o=>!['cancelled','returned'].includes(o.status)), rev=act.reduce((a,o)=>a+o.total,0), nn=orders.filter(o=>o.status==='new').length, pr=SERIES.filter(s=>s.old).length;
  const d14=[]; for(let i=13;i>=0;i--){ const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-i); d14.push(d); }
  const revDay=d14.map(d=>act.reduce((a,o)=>{ const x=new Date(o.date); x.setHours(0,0,0,0); return x.getTime()===d.getTime()?a+(+o.total||0):a; },0));
  const mxR=Math.max(1,...revDay);
  const revBars=d14.map((d,i)=>'<div><span title="'+esc(fmtA(revDay[i]))+'">'+(revDay[i]>=1000?Math.round(revDay[i]/100)/10+'\u202fk':String(revDay[i]))+'</span><i style="height:'+Math.max(3,revDay[i]/mxR*100)+'%"></i><small>'+d.getDate()+'</small></div>').join('');
  const agg={};
  act.forEach(o=>(o.lines||[]).forEach(l=>{ const t=l.title||'?'; if(!agg[t]) agg[t]={q:0,v:0,l:l}; agg[t].q+=(+l.qty||0); agg[t].v+=(+l.price||0)*(+l.qty||0); }));
  const top=Object.keys(agg).map(x=>({t:x,q:agg[x].q,v:agg[x].v,l:agg[x].l})).sort((a,b)=>b.v-a.v).slice(0,5);
  const mxT=Math.max(1,...top.map(x=>x.v));
  const topHtml=top.length?top.map(x=>{
    const it=x.l&&x.l.id?byId(x.l.id):null;
    const th=it?itemCover(it):(x.l&&(x.l.img||x.l.style)?cover({title:x.l.short||x.l.title,vol:x.l.img?null:x.l.vol,style:x.l.style,a:x.l.a,b:x.l.b,img:x.l.img}):'');
    return '<div class="hbar th-ln">'+(th?'<span class="th">'+th+'</span>':'')+'<span class="hb-t">'+esc(x.t)+'</span><span class="hb-v mono">'+fmtA(x.v)+'</span><div class="hb-r"><i style="width:'+Math.max(2,Math.round(x.v/mxT*100))+'%"></i></div></div>';
  }).join(''):'<p class="a-empty">Aucune vente pour le moment.</p>';
  const cntS={}; Object.keys(STAT).forEach(k=>{ cntS[k]=orders.filter(o=>o.status===k).length; });
  const mxS=Math.max(1,...Object.keys(STAT).map(k=>cntS[k]));
  const statHtml=Object.keys(STAT).map(k=>'<div class="hbar"><span class="hb-t">'+STAT[k]+'</span><span class="hb-v mono">'+cntS[k]+'</span><div class="hb-r"><i style="width:'+(cntS[k]?Math.max(2,Math.round(cntS[k]/mxS*100)):0)+'%"></i></div></div>').join('');
  return '<div class="a-top"><div><h1 class="a-h">Tableau de bord</h1><p class="a-sub">Vue d\u2019ensemble de ta boutique.</p></div><div class="a-acts"><a class="btn sm" href="#/admin/new">'+ICA.plus+'Ajouter un produit</a><a class="btn ghost sm" href="#/admin/orders">Voir les commandes</a></div></div>'
   +'<div class="kpis"><div class="kpi hot"><span>Nouvelles commandes</span><b>'+nn+'</b></div><div class="kpi"><span>Commandes</span><b>'+orders.length+'</b></div><div class="kpi"><span>Chiffre d\u2019affaires</span><b>'+fmtA(rev)+'</b></div><div class="kpi"><span>Séries · volumes</span><b>'+SERIES.length+' · '+SUM_ORD+'</b></div><div class="kpi"><span>Promos actives</span><b>'+pr+'</b></div></div>'
   +'<div class="ap"><h2>Chiffre d\u2019affaires \u00b7 14 jours</h2><div class="bars rev" id="revBars" role="img" aria-label="Chiffre d\u2019affaires par jour sur 14 jours : '+revDay.join(', ')+'">'+revBars+'</div></div>'
   +'<div class="cols2"><div class="ap"><h2>Top ventes</h2><div id="topProd">'+topHtml+'</div></div><div class="ap"><h2>Statuts des commandes</h2><div id="statDist">'+statHtml+'</div></div></div>'
   +'<div class="ap"><h2>Dernières commandes</h2>'+(orders.length?ordTable(orders.slice(0,5),false):'<p class="a-empty">Aucune commande pour le moment. Les commandes passées depuis la boutique apparaissent ici.</p>')+'</div>';
}

/* ---- Mouvements de stock ---- */
function admMovements(){
  const head='<div class="a-top"><div><h1 class="a-h">Mouvements de stock</h1><p class="a-sub">Entrées et sorties : commandes, annulations, corrections, import.</p></div><div class="a-acts"><select class="sel" data-a="movf" aria-label="Filtrer par produit"><option value="">Tous les produits</option>'+SERIES.map(s=>'<option value="'+esc(s.k)+'"'+(MOV_K===s.k?' selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></div></div>';
  if(!MOV){
    apiReq('/api/stock/movements?limit=100'+(MOV_K?'&k='+encodeURIComponent(MOV_K):''),{auth:true,timeout:15000})
      .then(rows=>{ MOV=Array.isArray(rows)?rows:[]; if(route.path==='/admin/movements') render(); })
      .catch(()=>{ MOV=[]; if(route.path==='/admin/movements'){ render(); toast('Journal de stock indisponible'); } });
    return head+'<div class="ap"><p class="a-empty">Chargement…</p></div>';
  }
  if(!MOV.length) return head+'<div class="empty"><h2>Aucun mouvement</h2><p>Les changements de stock (commandes, corrections, import) apparaîtront ici.</p></div>';
  const inSum=MOV.reduce((a,m)=>a+(Number(m.delta)>0?Number(m.delta):0),0);
  const outSum=MOV.reduce((a,m)=>a+(Number(m.delta)<0?-Number(m.delta):0),0);
  const sum='<div class="kpis"><div class="kpi"><span>Mouvements affichés</span><b>'+MOV.length+'</b></div><div class="kpi"><span>Entrées</span><b class="mv-up">+'+inSum+'</b></div><div class="kpi"><span>Sorties</span><b class="mv-dn">-'+outSum+'</b></div></div>';
  const body=MOV.map(m=>{
    const d=Number(m.delta)||0, s=SERIES.find(x=>x.k===m.k);
    return '<tr><td>'+esc(fdate(m.created_at))+'</td><td>'+(s?'<span class="mv-prod">'+serThumb(s)+'<b>'+esc(m.name||m.k)+'</b></span>':'<b>'+esc(m.name||m.k)+'</b>')+'</td><td><span class="mv-chip '+(d>0?'up':'dn')+'">'+(d>0?'+':'')+d+'</span></td><td class="mono">'+(Number(m.stock_after)||0)+'</td><td><span class="mv-rsn">'+esc(m.reason||'—')+'</span>'+(m.ref?'<br><small class="mut mono">'+esc(m.ref)+'</small>':'')+'</td></tr>';
  }).join('');
  return head+sum+'<div class="tw"><table class="t"><thead><tr><th>Date</th><th>Produit</th><th>Δ</th><th>Stock après</th><th>Motif</th></tr></thead><tbody>'+body+'</tbody></table></div>';
}

/* ---- Commandes ---- */
function ordTable(list,full){
  return '<div class="tw"><table class="t"><thead><tr><th>Réf.</th><th>Date</th><th>Client</th><th>Wilaya</th><th>Total</th><th>Statut</th><th><span class="sr">Actions</span></th></tr></thead><tbody>'
   +list.map(o=>'<tr><td><b class="mono">'+esc(o.id)+'</b></td><td>'+esc(fdate(o.date))+'</td><td>'+esc(o.name)+'<br><small class="mut">'+esc(o.phone)+'</small></td><td>'+esc(o.wil)+'</td><td><b>'+fmtA(o.total)+'</b></td>'
    +'<td>'+(full?'<select class="sel sm" data-a-status="'+esc(o.id)+'" aria-label="Statut de '+esc(o.id)+'">'+Object.keys(STAT).map(k=>'<option value="'+k+'"'+(o.status===k?' selected':'')+'>'+STAT[k]+'</option>').join('')+'</select>':'<span class="st '+esc(o.status)+'">'+esc(STAT[o.status]||o.status)+'</span>')+'</td>'
    +'<td><div class="acts"><button class="btn soft sm" type="button" data-a="odet" data-id="'+esc(o.id)+'">Détails</button>'
    +(full?'<a class="btn soft sm" href="https://wa.me/'+intl(o.phone)+'?text='+encodeURIComponent('Bonjour '+o.name+', concernant votre commande '+o.id)+'" target="_blank" rel="noopener">WhatsApp</a><button class="btn danger sm" type="button" data-a="odel" data-id="'+esc(o.id)+'">Supprimer</button>':'')
    +'</div></td></tr>').join('')+'</tbody></table></div>';
}
function admOrders(){
  const list=AD.ost==='all'?orders:orders.filter(o=>o.status===AD.ost);
  const tabs=[['all','Toutes']].concat(Object.keys(STAT).map(k=>[k,STAT[k]]));
  return '<div class="a-top"><div><h1 class="a-h">Commandes</h1><p class="a-sub">Suis et mets à jour l\u2019état de chaque commande.</p></div></div>'
   +'<div class="a-row"><div class="tabs" role="group" aria-label="Filtrer par statut">'+tabs.map(x=>'<button class="chip" type="button" data-a="ost" data-v="'+x[0]+'" aria-pressed="'+(AD.ost===x[0])+'">'+x[1]+' <span class="mono">'+(x[0]==='all'?orders.length:orders.filter(o=>o.status===x[0]).length)+'</span></button>').join('')+'</div><button class="btn soft sm" type="button" data-a="ocsv"'+(orders.length?'':' disabled')+'>Exporter en CSV</button></div>'
   +(list.length?ordTable(list,true):'<div class="empty"><h2>Aucune commande</h2><p>Les commandes envoyées depuis la boutique apparaissent ici.</p></div>');
}
function parcelBlock(o){
  if(!o._srvId) return '';
  let inner='';
  if(o.carrier&&o.tracking){
    const cn=o.carrier==='yalidine'?'Yalidine':(o.carrier==='anderson'?'Anderson Delivery':'ZR Express');
    const href=o.carrier==='yalidine'?('https://yalidine.app/suivi/'+encodeURIComponent(o.tracking)):(o.carrier==='anderson'?'https://suivi.ecotrack.dz/suivi/':'https://www.zrexpress.net/');
    inner='<dl class="dl" style="margin:0"><dt>Transporteur</dt><dd>'+cn+'</dd><dt>Suivi</dt><dd><b class="mono">'+esc(o.tracking)+'</b> \u2014 <a class="lnk" href="'+esc(href)+'" target="_blank" rel="noopener">ouvrir</a></dd><dt>Statut</dt><dd>'+(o.tracking_status?esc(o.tracking_status):'—')+'</dd></dl>'
     +'<div class="a-acts" style="margin-top:10px"><button class="btn soft sm" type="button" data-a="px-refresh" data-id="'+esc(o._srvId)+'">Actualiser le suivi</button>'
     +(o.label_url?(/^data:/i.test(o.label_url)?'<a class="btn soft sm" href="'+esc(o.label_url)+'" download="etiquette-'+esc(o.tracking)+'.pdf">Étiquette</a>':'<a class="btn soft sm" href="'+esc(o.label_url)+'" target="_blank" rel="noopener">Étiquette</a>'):'<button class="btn soft sm" type="button" data-a="px-label" data-id="'+esc(o._srvId)+'">Étiquette</button>')
     +'<button class="btn danger sm" type="button" data-a="px-cancel" data-id="'+esc(o._srvId)+'"'+(o.carrier==='anderson'?'':' hidden')+'>Annuler le colis</button></div>';
  } else if(CARR===null){ inner='<p class="a-empty">Chargement…</p>'; }
  else{
    const bs=[];
    if(CARR.yalidine) bs.push('<button class="btn soft sm" type="button" data-a="px-create" data-id="'+esc(o._srvId)+'" data-c="yalidine">Créer le colis Yalidine</button>');
    if(CARR.zr) bs.push('<button class="btn soft sm" type="button" data-a="px-create" data-id="'+esc(o._srvId)+'" data-c="zr">Créer le colis ZR Express</button>');
    if(CARR.anderson) bs.push('<button class="btn soft sm" type="button" data-a="px-create" data-id="'+esc(o._srvId)+'" data-c="anderson">Créer le colis Anderson Delivery</button>');
    inner=bs.length?'<p class="hint" style="margin:0 0 8px">Colis non créé : le transporteur reçoit adresse, téléphone et montant à encaisser.</p><div class="a-acts">'+bs.join('')+'</div>'
      :'<p class="a-empty">Aucun transporteur configuré — ajoute les clés API dans .env puis redéploie (voir Paramètres \u2192 Transporteurs).</p>';
  }
  if(PX&&PX.id===o._srvId&&PX.stops&&PX.stops.length){
    inner+='<div class="fld" style="margin-top:12px"><label for="px-stop">Point relais</label><select id="px-stop">'+PX.stops.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('')+'</select></div>'
     +'<div class="a-acts" style="margin-top:8px"><button class="btn sm" type="button" data-a="px-go" data-id="'+esc(o._srvId)+'" data-c="'+esc(PX.c)+'">Valider le bureau</button></div>';
  }
  return '<div class="ap" style="margin:14px 0 0"><h2>Livraison</h2>'+inner+'</div>';
}
function ordModal(o){
  amO=o._srvId||o.id;
  if(CARR===null&&o._srvId) ensureCarr().then(()=>{ if(amO===(o._srvId||o.id)&&!$('#am').hidden) ordModal(o); });
  const ths=o.lines.map(l=>{ const it=byId(l.id); return it?itemCover(it):(l.img||l.style?cover({title:l.short||l.title,vol:l.img?null:l.vol,style:l.style,a:l.a,b:l.b,author:l.author,img:l.img}):''); }).filter(Boolean);
  const hero=ths.length?'<div class="am-thumbs">'+ths.map(th=>'<span class="am-hero">'+th+'</span>').join('')+'</div>':'';
  amOpen('<h2 class="am-h">Commande '+esc(o.id)+'</h2><span class="st '+esc(o.status)+'">'+esc(STAT[o.status]||o.status)+'</span>'
   +'<div class="am-info"><dl class="dl" style="margin-top:16px"><dt>Date</dt><dd>'+esc(fdate(o.date))+'</dd><dt>Client</dt><dd>'+esc(o.name)+'</dd><dt>Téléphone</dt><dd>'+esc(o.phone)+'</dd><dt>Wilaya</dt><dd>'+esc(o.wil)+'</dd><dt>Adresse</dt><dd>'+esc(o.addr||'—')+'</dd><dt>Livraison</dt><dd>'+esc(o.ship==='home'?'À domicile':'Point relais')+' ('+fmtA(o.shipCost)+')</dd></dl>'+hero+'</div>'
   +'<div class="am-lines">'+o.lines.map(l=>'<div><span>'+esc(l.title)+' \u00d7'+l.qty+'</span><b>'+fmtA(l.price*l.qty)+'</b></div>').join('')+'<div><span>Livraison</span><b>'+fmtA(o.shipCost)+'</b></div><div><b>Total</b><b>'+fmtA(o.total)+'</b></div></div>'
   +parcelBlock(o)
   +'<div class="am-act"><a class="btn soft sm" href="https://wa.me/'+intl(o.phone)+'?text='+encodeURIComponent('Bonjour '+o.name+', concernant votre commande '+o.id)+'" target="_blank" rel="noopener">Écrire sur WhatsApp</a><button class="btn sm" type="button" data-a="am-x">Fermer</button></div>');
}
function ordersCSV(){
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const rows=[['Réf','Date','Nom','Téléphone','Wilaya','Adresse','Livraison','Frais','Produits','Total','Statut']];
  orders.forEach(o=>rows.push([o.id,fdate(o.date),o.name,o.phone,o.wil,o.addr,o.ship==='home'?'Domicile':'Point relais',o.shipCost,o.lines.map(l=>l.title+' x'+l.qty).join(' | '),o.total,STAT[o.status]||o.status]));
  return '\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n');
}

/* ---- Produits ---- */
function prodRows(){
  const q=AD.q.trim();
  const l=SERIES.filter(s=>(AD.type==='all'||s.type===AD.type)
    &&(AD.stock==='all'||(AD.stock==='in'?s.stock>0:s.stock<=0))
    &&(!q||qHit(serHay(s),q)));
   if(!l.length) return '<tr><td colspan="9"><p class="a-empty">Aucune série trouvée.</p></td></tr>';
   return l.map(s=>'<tr><td>'+serThumb(s)+'</td><td class="pn"><b>'+esc(s.name)+'</b><br><small class="mut">'+esc(s.author||'—')+'</small></td><td data-l="Type">'+esc(I18N.fr['ty_'+s.type])+'</td><td data-l="Langue">'+esc(I18N.fr['lang_'+s.lang]||'—')+'</td>'
    +'<td data-l="Prix">'+(s.old?'<s>'+fmtA(s.old)+'</s><br>':'')+'<b>'+fmtA(s.price)+'</b></td><td data-l="Volumes">'+s.vols.length+' <small class="mut">('+esc(volsTxt(s.vols))+')</small></td>'
    +'<td data-l="Stock">'+(s.stock>0?'<b>'+s.stock+'</b>':'<span class="st" style="color:#c0392b">Épuisé</span>')+'</td>'
    +'<td class="pf"><button class="rb s fv" type="button" data-a="feat" data-k="'+esc(s.k)+'" aria-pressed="'+(!!s.feat)+'" aria-label="Mettre en avant : '+esc(s.name)+'">'+ICA.star+'</button></td>'
    +'<td class="pa"><div class="acts"><a class="btn soft sm" href="#/admin/edit/'+esc(s.k)+'">Modifier</a><button class="btn soft sm" type="button" data-a="dup" data-k="'+esc(s.k)+'">Dupliquer</button><button class="btn danger sm" type="button" data-a="del" data-k="'+esc(s.k)+'">Supprimer</button></div></td></tr>').join('');
}
function admProducts(){
  return '<div class="a-top"><div><h1 class="a-h">Produits</h1><p class="a-sub">Séries et volumes affichés dans la boutique.</p></div><div class="a-acts"><a class="btn sm" href="#/admin/new">'+ICA.plus+'Ajouter un produit</a></div></div>'
   +'<div class="tool"><div class="scry big" data-state="'+(AD.q?'open':'closed')+'"><div class="scry-field"><div class="scry-pane"><input type="search" id="aq" value="'+esc(AD.q)+'" placeholder="Rechercher une série ou un auteur…" aria-label="Rechercher" autocomplete="off"></div></div><button class="scry-btn" type="button" aria-label="Rechercher" aria-expanded="'+(AD.q?'true':'false')+'"><span class="scry-i s">'+IC.search+'</span><span class="scry-i x"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span></button></div>'
   +'<select class="sel" id="atype" aria-label="Filtrer par type"><option value="all">Tous les types</option>'+TYPES.map(k=>'<option value="'+k+'"'+(AD.type===k?' selected':'')+'>'+I18N.fr['ty_'+k]+'</option>').join('')+'</select>'
   +'<select class="sel" id="astock" aria-label="Filtrer par stock"><option value="all"'+(AD.stock==='all'?' selected':'')+'>Tout le stock</option><option value="in"'+(AD.stock==='in'?' selected':'')+'>En stock</option><option value="out"'+(AD.stock==='out'?' selected':'')+'>Épuisés</option></select></div>'
   +'<div class="tw cards"><table class="t"><thead><tr><th><span class="sr">Couverture</span></th><th>Série</th><th>Type</th><th>Langue</th><th>Prix</th><th>Volumes</th><th>Stock</th><th>Vedette</th><th><span class="sr">Actions</span></th></tr></thead><tbody id="atb">'+prodRows()+'</tbody></table></div>';
}
function imgField(name,label,hint,val){
  const isData=val&&val.indexOf('data:')===0;
  return '<div class="fld"><label for="lnk-'+name+'">'+label+'</label><div class="imgrow"><div class="imgprev" id="pv-'+name+'">'+(val?'<img src="'+esc(cImg(val,300))+'" alt="">':'<span>Aucune image</span>')+'</div>'
   +'<div class="imgbtns"><label class="btn soft sm" for="up-'+name+'">Téléverser</label><input class="sr" id="up-'+name+'" type="file" accept="image/*" data-a-file="'+name+'"><button type="button" class="btn ghost sm" data-a="clear-img" data-fld="'+name+'">Retirer</button></div></div>'
   +'<input type="url" id="lnk-'+name+'" placeholder="… ou colle un lien https://…" value="'+(val&&!isData?esc(val):'')+'"><input type="hidden" name="'+name+'" value="'+esc(val||'')+'">'+(hint?'<p class="hint">'+hint+'</p>':'')+'</div>';
}
/* ---- Choix du type de produit ---- */
function admNewChoose(){
  const card=(href,ic,t,d,pts)=>'<a class="ap kind" href="#'+href+'"><span class="kind-ic ic">'+ic+'</span><h2>'+t+'</h2><p class="a-sub">'+d+'</p><ul>'+pts.map(x=>'<li>'+x+'</li>').join('')+'</ul><span class="btn sm">Continuer</span></a>';
  return '<div class="a-top"><div><h1 class="a-h">Ajouter un produit</h1><p class="a-sub">Quel type de produit veux-tu ajouter ? Le formulaire s\u2019adapte à ton choix.</p></div><a class="btn ghost sm" href="#/admin/products">Annuler</a></div>'
   +'<div class="kind-grid">'
    +card('/admin/new/book',ICA.box,'Livre','Manga, manhwa ou novel.',['Auteur, langue et genres','Plusieurs volumes d\u2019un coup (ex : 1-12)','Couverture de chaque série'])
   +card('/admin/new/goods',(GI.figurine||ICA.tag),'Goodie','Figurine, poster, vêtement, mug, sticker…',['Catégorie, nom et univers','Un seul prix, pas de volumes','Photo du produit'])
   +'</div>';
}
/* ---- Formulaire (variante Livre ou Goodie) ---- */
function admSeriesForm(s,kind){
  const isNew=!s;
  if(s) kind=isGood(s.type)?'goods':'book';
  const gd=kind==='goods';
  s=s||{k:'',name:'',desc:'',short:'',type:gd?'':'manga',lang:'fr',genres:[],author:'',price:gd?1500:2000,old:0,stock:10,vols:[1],label:'',style:gd?'figurine':'manga',a:'#5b3b7a',b:'#e8a7c4',feat:false,img:'',art:''};
  const opts=(arr,cur,lab)=>arr.map(v=>'<option value="'+v+'"'+(cur===v?' selected':'')+'>'+esc(lab(v))+'</option>').join('');
  const cats=(gd?GOODS:BOOKS).map(k=>'<label class="chip ck"><input type="radio" name="type" value="'+k+'"'+(s.type===k?' checked':'')+'>'+esc(I18N.fr['ty_'+k])+'</label>').join('');
  const sec=(n,t,body)=>'<div class="ap"><h2>'+n+'. '+t+'</h2>'+body+'</div>';
  const info=sec(1,gd?'Le produit':'La série',
    '<div class="fld"><label id="sf-tl">Catégorie <span class="req">*</span></label><div class="chips" id="sf-type" role="radiogroup" aria-labelledby="sf-tl">'+cats+'</div></div>'
    +'<div class="fgrid">'
    +fld('sf-name',(gd?'Nom du produit':'Nom de la série')+' <span class="req">*</span>','<input id="sf-name" name="name" value="'+esc(s.name)+'" placeholder="'+(gd?'Ex : Figurine Luffy Gear 5':'Ex : One Piece')+'" autocomplete="off">')
    +fld('sf-author',gd?'Univers / licence':'Auteur','<input id="sf-author" name="author" value="'+esc(s.author||'')+'" placeholder="'+(gd?'Ex : One Piece':'Ex : Eiichiro Oda')+'" autocomplete="off">','Facultatif.')
    +fld('sf-short','Titre court sur la couverture','<input id="sf-short" name="short" value="'+esc(s.short||'')+'" autocomplete="off">','Facultatif. Utile si le nom est long.')
    +(gd?'<input type="hidden" name="lang" value=""><input type="hidden" name="label" value="">'
        :fld('sf-lang','Langue','<select id="sf-lang" name="lang">'+opts(['fr','en','ar'],s.lang,k=>I18N.fr['lang_'+k])+'</select>')
          +fld('sf-label','Numérotation','<select id="sf-label" name="label"><option value="">Tome</option><option value="book"'+(s.label==='book'?' selected':'')+'>Livre</option></select>'))
    +'</div>'
    +fld('sf-desc','Description','<textarea id="sf-desc" name="desc" rows="4" maxlength="800" placeholder="Présente le produit en quelques lignes : histoire, état, format, détails utiles…">'+esc(s.desc||'')+'</textarea>','Facultatif. Affichée sur la page du produit (800 caractères max).'));
  const price=sec(2,gd?'Prix':'Prix et volumes',
    '<div class="fgrid">'
    +fld('sf-price','Prix (DA) <span class="req">*</span>','<input id="sf-price" name="price" type="number" min="1" step="50" inputmode="numeric" value="'+s.price+'">')
    +fld('sf-old','Ancien prix barré (DA)','<input id="sf-old" name="old" type="number" min="0" step="50" inputmode="numeric" value="'+(s.old||'')+'">','Laisse vide s\u2019il n\u2019y a pas de promotion.')
    +fld('sf-stock','Quantité en stock <span class="req">*</span>','<input id="sf-stock" name="stock" type="number" min="0" step="1" inputmode="numeric" value="'+(s.stock!=null?s.stock:10)+'">','0 = produit épuisé (bouton d\u2019ajout au panier grisé).')
    +(gd?'<input type="hidden" name="vols" value="1">'
        :'<div class="full">'+fld('sf-vols','Volumes disponibles <span class="req">*</span>','<input id="sf-vols" name="vols" value="'+esc(volsTxt(s.vols))+'" autocomplete="off">','Ex : 1-5, 8, 10. Les plages sont acceptées.')+'</div>')
    +'</div>'
    +'<label class="opt"><input type="checkbox" name="feat"'+(s.feat?' checked':'')+'><span>'+(gd?'Mettre en avant sur l\u2019accueil':'Afficher dans « Séries populaires » (accueil)')+'</span></label>');
  const genres=gd?'':sec(3,'Genres','<div class="fld"><label id="sf-gl">Choisis au moins un genre <span class="req">*</span></label><div class="chips" id="sf-gchips" role="group" aria-labelledby="sf-gl">'+DEMOS.concat(GENRES).map(g=>'<label class="chip ck"><input type="checkbox" name="genre" value="'+g+'"'+(s.genres.includes(g)?' checked':'')+'>'+esc(glab(g))+'</label>').join('')+'</div></div>');
  const imgs=sec(gd?3:4,gd?'Photo':'Images',
    imgField('img',gd?'Photo du produit':'Couverture','Idéal : 600 px de large. Sans image, une vignette est générée avec les couleurs choisies.',s.img||'')
    +(gd?'':imgField('art','Dessin de fond (page produit)','Dessin au trait du personnage, noir sur fond blanc ou transparent. Il s\u2019affiche en fondu derrière la fiche.',s.art||''))
    +'<input type="hidden" name="style" value="'+esc(s.style)+'">'
    +'<div class="fgrid"><div class="fld"><label for="sf-ca">Couleur 1 (vignette générée)</label><input id="sf-ca" name="ca" type="color" value="'+s.a+'"></div><div class="fld"><label for="sf-cb">Couleur 2</label><input id="sf-cb" name="cb" type="color" value="'+s.b+'"></div></div>'
    +(gd?'<input type="hidden" name="art" value="">':''));
  return '<form id="sf" data-k="'+esc(s.k)+'" data-kind="'+kind+'" novalidate><div class="a-top"><div><h1 class="a-h">'+(isNew?(gd?'Nouveau goodie':'Nouveau livre'):'Modifier le produit')+'</h1><p class="a-sub">'+(isNew?'Les champs marqués d\u2019une étoile sont obligatoires. L\u2019aperçu se met à jour en direct.':esc(s.name))+'</p></div><div class="a-acts"><a class="btn ghost sm" href="#/admin/'+(isNew?'new':'products')+'">'+(isNew?'Changer de type':'Annuler')+'</a><button class="btn sm" type="submit">Enregistrer</button></div></div>'
   +'<ul class="err-box" id="sf-err" role="alert" hidden></ul><div class="sf-wrap"><div>'+info+price+genres+imgs
   +'<div class="a-acts"><button class="btn" type="submit">'+(isNew?'Ajouter le produit':'Enregistrer')+'</button><a class="btn ghost" href="#/admin/products">Annuler</a></div></div>'
   +'<aside class="ap sf-side"><h2>Aperçu</h2><div class="sf-prev" id="sfPrev"></div><dl class="dl" id="sfSum" style="margin-top:16px"></dl><p class="hint" id="sfChk"></p></aside></div></form>';
}
function sfPreview(){
  const fm=$('#sf'), pv=$('#sfPrev'); if(!fm||!pv) return;
  const v=n=>{ const el=fm.elements.namedItem(n); return el?String(el.value):''; };
  const gd=fm.dataset.kind==='goods', vols=parseVols(v('vols')), price=parseInt(v('price'),10), old=parseInt(v('old'),10), ty=v('type');
  pv.innerHTML=cover({title:v('short').trim()||v('name').trim()||'Titre',explicit:!!v('short').trim(),vol:gd?null:(vols.length?vols[0]:1),style:v('style'),a:v('ca'),b:v('cb'),author:v('author').trim(),img:v('img')});
  const sm=$('#sfSum'); if(!sm) return;
  sm.innerHTML='<dt>Catégorie</dt><dd>'+esc(I18N.fr['ty_'+ty]||'—')+'</dd><dt>Prix</dt><dd>'+(price>0?fmtA(price):'—')+(price>0&&old>price?' <s class="mut">'+fmtA(old)+'</s>':'')+'</dd>'+(gd?'':'<dt>Volumes</dt><dd>'+(vols.length||0)+'</dd>');
  const miss=[]; if(!ty) miss.push('catégorie'); if(v('name').trim().length<2) miss.push('nom'); if(!(price>0)) miss.push('prix');
  if(!gd){ if(!vols.length) miss.push('volumes'); if(!$$('input[name="genre"]:checked',fm).length) miss.push('genre'); }
  $('#sfChk').textContent=miss.length?'À compléter : '+miss.join(', ')+'.':'Tout est prêt, tu peux enregistrer.';
}
function setImg(name,url,fromLink){
  const ln=$('#lnk-'+name);
  if(url&&!/^(https?:\/\/|data:image\/)/i.test(url)){ toast('Lien d\u2019image invalide'); url=''; if(ln) ln.value=''; fromLink=true; }
  const hid=document.querySelector('input[type="hidden"][name="'+name+'"]'); if(hid) hid.value=url;
  const pv=$('#pv-'+name); if(pv) pv.innerHTML=url?'<img src="'+esc(cImg(url,300))+'" alt="">':'<span>Aucune image</span>';
  if(ln&&!fromLink) ln.value=url&&url.indexOf('data:')!==0?url:'';
  if(!url){ const fi=$('#up-'+name); if(fi) fi.value=''; }
  sfPreview();
}
function saveSeries(fm){
  const g=n=>{ const el=fm.elements.namedItem(n); return el?String(el.value).trim():''; };
  const gd=fm.dataset.kind==='goods', errs=[];
  const name=g('name'), type=g('type'), price=parseInt(g('price'),10), oldRaw=g('old'), old=oldRaw?parseInt(oldRaw,10):0, stock=Math.max(0,parseInt(g('stock'),10)||0), vols=gd?[1]:parseVols(g('vols'));
  const genres=$$('input[name="genre"]:checked',fm).map(x=>x.value);
  if(!type) errs.push(['Choisis une catégorie.','sf-type']);
  if(name.length<2) errs.push(['Le nom est obligatoire (2 lettres minimum).','sf-name']);
  if(!(price>0)) errs.push(['Indique un prix valide (supérieur à 0).','sf-price']);
  if(oldRaw&&!(old>price)) errs.push(['L\u2019ancien prix doit être supérieur au prix actuel.','sf-old']);
  if(!gd&&!vols.length) errs.push(['Indique au moins un volume (ex : 1-5, 8).','sf-vols']);
  if(!gd&&!genres.length) errs.push(['Choisis au moins un genre (ex : Action, Fantasy…).','sf-gchips']);
  $$('#sf [aria-invalid]').forEach(n=>n.removeAttribute('aria-invalid'));
  if(errs.length){
    const e=$('#sf-err'); e.innerHTML=errs.map(x=>'<li>'+esc(x[0])+'</li>').join(''); e.hidden=false;
    errs.forEach(x=>{ const n=$('#'+x[1]); if(n) n.setAttribute('aria-invalid','true'); });
    e.scrollIntoView({block:'center'});
    const f1=$('#'+errs[0][1]); if(f1&&/^(INPUT|SELECT)$/.test(f1.tagName)) f1.focus({preventScroll:true});
    return;
  }
  $('#sf-err').hidden=true;
  const key=fm.dataset.k;
  const data={name,desc:g('desc'),short:g('short'),author:g('author'),type,lang:gd?'':g('lang'),label:gd?'':g('label'),genres:gd?[]:genres,price,old,stock,vols,style:g('style')||type,a:g('ca'),b:g('cb'),feat:!!fm.elements.namedItem('feat').checked,img:g('img'),art:gd?'':g('art')};
  if(key){ const s=SERIES.find(x=>x.k===key); if(s) Object.assign(s,data); }
  else{
    let k; do{ k=(name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8)||'s')+Math.random().toString(36).slice(2,5); }while(SERIES.some(x=>x.k===k));
    SERIES.unshift(Object.assign({k},data));
  }
  SERIES.forEach(normSeries);
  const target=key?SERIES.find(x=>x.k===key):SERIES[0];
  if(persist()){ rebuild(); toast(key?'Produit modifié':'Produit ajouté'); go('/admin/products'); }
  if(target) (key?pushSeries(target):pushNewSeries(target)).catch(syncFail);
}

/* ---- Promotions ---- */
function admPromos(){
  const list=SERIES.filter(s=>AD.ptype==='all'||s.type===AD.ptype);
  const rows=list.map(s=>{
    const pct=s.old?Math.round((1-s.price/s.old)*100):0;
    return '<tr><td><input type="checkbox" class="cb" data-a-sel="'+esc(s.k)+'"'+(AD.sel[s.k]?' checked':'')+' aria-label="Sélectionner '+esc(s.name)+'"></td><td>'+serThumb(s)+'</td><td><b>'+esc(s.name)+'</b></td><td>'+fmtA(s.old||s.price)+'</td><td><b>'+fmtA(s.price)+'</b></td><td>'+(s.old?'<span class="st confirmed">-'+pct+'%</span>':'<span class="mut">—</span>')+'</td><td>'+(s.old?'<button class="btn soft sm" type="button" data-a="promo-row" data-k="'+esc(s.k)+'">Retirer</button>':'')+'</td></tr>';
  }).join('');
  return '<div class="a-top"><div><h1 class="a-h">Promotions</h1><p class="a-sub">Applique une réduction à plusieurs séries en une fois.</p></div><div class="a-acts"><select class="sel" data-a="ptype" aria-label="Filtrer par type"><option value="all">Tous les types</option>'+TYPES.map(k=>'<option value="'+k+'"'+(AD.ptype===k?' selected':'')+'>'+esc(I18N.fr['ty_'+k])+'</option>').join('')+'</select></div></div>'
   +'<div class="ap promo-bar"><div class="fld"><label for="ppct">Réduction (%)</label><input id="ppct" type="number" min="1" max="90" value="20" inputmode="numeric"></div>'
   +'<button class="btn" type="button" data-a="promo-apply">Appliquer aux séries cochées</button><button class="btn ghost" type="button" data-a="promo-clear">Retirer la promo des séries cochées</button><button class="btn soft" type="button" data-a="promo-all">Tout cocher / décocher</button></div>'
   +(list.length?'<div class="tw promo-t"><table class="t"><thead><tr><th><span class="sr">Choisir</span></th><th><span class="sr">Couverture</span></th><th>Série</th><th>Prix normal</th><th>Prix actuel</th><th>Réduction</th><th><span class="sr">Actions</span></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty"><h2>Aucune série de ce type</h2><p>Choisis un autre type ou ajoute des produits.</p></div>');
}
function promoKeys(){ return SERIES.filter(s=>AD.sel[s.k]).map(s=>s.k); }

/* ---- Sections d'accueil ---- */
function admHomeSec(){
  const R=[['promo','Promotions'],['manga','Nouveaux mangas'],['manhwa','Nouveaux manhwas'],['novel','Nouveaux novels'],['goods','Nouveaux goodies']];
  return '<div class="a-top"><div><h1 class="a-h">Sections d\u2019accueil</h1><p class="a-sub">Choisis les rangées affichées sur la page d\u2019accueil de la boutique.</p></div></div>'
   +'<div class="ap">'+R.map(r=>'<div class="sw-row" style="padding:14px 0;border-bottom:1px solid var(--line)"><div><h3>'+r[1]+'</h3><p>'+(HOMESEC[r[0]]?'Affichée sur l\u2019accueil':'Masquée')+'</p></div><button class="sw" type="button" role="switch" data-a="homesec" data-k="'+r[0]+'" aria-checked="'+(!!HOMESEC[r[0]])+'" aria-label="'+r[1]+'"></button></div>').join('')+'</div>';
}
/* ---- Prochaines sorties (ancienne section, plus affichée) ---- */
function admSoon(){
  return '<div class="a-top"><div><h1 class="a-h">Prochaines sorties</h1><p class="a-sub">Affichées dans la section « Bientôt » de l\u2019accueil.</p></div><button class="btn sm" type="button" data-a="soon-new">'+ICA.plus+'Ajouter</button></div>'
   +(SOON.length?'<div class="soon-grid">'+SOON.map((s,i)=>'<article class="ap soon-c"><div class="soon-cv">'+cover({title:s.name,vol:null,style:s.style,a:s.a,b:s.b,img:s.img})+'</div><h3>'+esc(s.name)+'</h3><div class="acts"><button class="btn soft sm" type="button" data-a="soon-edit" data-i="'+i+'">Modifier</button><button class="btn danger sm" type="button" data-a="soon-del" data-i="'+i+'">Supprimer</button></div></article>').join('')+'</div>':'<div class="empty"><h2>Aucune sortie annoncée</h2><button class="btn" type="button" data-a="soon-new">Ajouter une sortie</button></div>');
}
function soonForm(i){
  const s=i>=0?SOON[i]:{name:'',style:'manga',a:'#5a2fb5',b:'#26a6d9',img:''};
  amOpen('<form id="soonf" data-i="'+i+'" novalidate><h2 class="am-h">'+(i>=0?'Modifier la sortie':'Nouvelle sortie')+'</h2>'
   +fld('so-name','Titre','<input id="so-name" name="name" value="'+esc(s.name)+'" autocomplete="off" aria-describedby="soon-e"><p class="err" id="soon-e" role="alert" hidden>Le titre est obligatoire.</p>')
   +'<div class="fgrid"><div class="fld full"><label for="so-style">Style</label><select id="so-style" name="style">'+TYPES.map(k=>'<option value="'+k+'"'+(s.style===k?' selected':'')+'>'+esc(I18N.fr['ty_'+k])+'</option>').join('')+'</select></div>'
   +'<div class="fld"><label for="so-ca">Couleur 1</label><input id="so-ca" name="ca" type="color" value="'+s.a+'"></div><div class="fld"><label for="so-cb">Couleur 2</label><input id="so-cb" name="cb" type="color" value="'+s.b+'"></div></div>'
   +imgField('img','Couverture (facultatif)','',s.img||'')
   +'<div class="am-act"><button class="btn ghost sm" type="button" data-a="am-x">Annuler</button><button class="btn sm" type="submit">Enregistrer</button></div></form>');
}
function saveSoon(fm){
  const g=n=>String(fm.elements.namedItem(n).value).trim(), name=g('name');
  if(name.length<2){ $('#soon-e').hidden=false; fm.elements.namedItem('name').focus(); return; }
  const o={name,style:g('style'),a:g('ca'),b:g('cb'),img:g('img')}, i=+fm.dataset.i;
  if(i>=0) SOON[i]=o; else SOON.unshift(o);
  persist(); amClose(); render(); toast('Sortie enregistrée');
  pushSoon().catch(syncFail);
}

/* ---- Paramètres ---- */
function admSettings(){
  const optsFor=sel=>ITEMS.map(it=>'<option value="'+esc(it.id)+'"'+(it.id===sel?' selected':'')+'>'+esc(itemTitle(it))+(+it.s.stock>0?'':' — épuisé')+'</option>').join('');
  const slots=HERO.slice(0,7).concat(Array(7).fill('')).slice(0,7);
  const heroRows=slots.map((id,i)=>{
    const cur=byId(id);
    return '<div class="fld"><label for="hero-'+i+'">Carte '+(i+1)+'</label><div class="imgrow"><div class="imgprev">'+(cur?itemCover(cur):'<span>Aucune</span>')+'</div>'
     +'<select id="hero-'+i+'" name="hero'+i+'" data-csimg style="flex:1;min-width:0">'+optsFor(id)+'</select></div></div>';
   }).join('');
  return '<div class="a-top"><div><h1 class="a-h">Paramètres</h1><p class="a-sub">Boutique, livraison, sécurité et sauvegarde.</p></div></div><div class="set-grid">'
   +'<div class="set-duo set-duo-home">'
   +'<form class="ap" id="herof" novalidate style="grid-column:1/-1"><h2>Bannière d\u2019accueil</h2><p class="a-sub" style="margin:0 0 16px">Choisis les 7 volumes affichés en éventail sur la page d\u2019accueil. Les volumes épuisés peuvent aussi être choisis. La bannière reste exactement comme tu l\u2019as choisie, même si un volume tombe en rupture. Pour changer une photo, modifie la « Couverture » du volume choisi dans <a href="#/admin/products">Produits</a>.</p>'
   +heroRows+'<button class="btn" type="submit">Enregistrer la bannière</button></form>'
    +'</div>'
   +'<div class="set-duo">'
   +'<form class="ap" id="stf" novalidate><h2>Boutique et livraison</h2>'
   +fld('st-name','Nom de la boutique','<input id="st-name" name="sname" value="'+esc(STORE.name)+'">')
   +fld('st-wa','Numéro WhatsApp','<input id="st-wa" name="swa" inputmode="numeric" value="'+esc(STORE.whatsapp)+'">','Format international sans « + » (ex : 213550000000). Reçoit les commandes.')
    +fld('st-ig','Lien Instagram','<input id="st-ig" name="sig" type="url" value="'+esc(STORE.instagram)+'">')
    +fld('st-api','URL du backend (API)','<input id="st-api" name="sapi" type="url" inputmode="url" placeholder="https://mon-backend.exemple.com" value="'+esc(API_BASE)+'">','Adresse qui reçoit les commandes et envoie la notification Telegram. Laisse vide si la boutique et le backend sont sur le même domaine.')
   +'<div class="fgrid">'+fld('st-home','Livraison à domicile (DA) – base zone Centre','<input id="st-home" name="shome" type="number" min="0" step="50" value="'+SHIP.home+'">')+fld('st-desk','Point relais (DA) – base zone Centre','<input id="st-desk" name="sdesk" type="number" min="0" step="50" value="'+SHIP.stopdesk+'">')+'</div>'
   +'<p class="err" id="stf-e" role="alert" hidden></p><button class="btn" type="submit">Enregistrer</button></form>'
   +'<form class="ap" id="pwf" novalidate><h2>Mot de passe admin</h2>'
   +fld('pw-c','Mot de passe actuel','<input id="pw-c" name="cp" type="password" autocomplete="current-password">')
   +fld('pw-n','Nouveau mot de passe','<input id="pw-n" name="np" type="password" autocomplete="new-password">','4 caractères minimum.')
   +fld('pw-n2','Confirmer','<input id="pw-n2" name="np2" type="password" autocomplete="new-password">')
   +'<p class="err" id="pwf-e" role="alert" hidden></p><button class="btn" type="submit">Changer le mot de passe</button><p class="hint" style="margin-top:12px">Ce mot de passe protège seulement l\u2019accès depuis ce navigateur : ce n\u2019est pas une sécurité serveur.</p></form>'
   +'</div>'
   +'<div class="set-duo">'
   +'<div class="ap"><h2>Sauvegarde des données</h2><p class="a-sub" style="margin:0 0 16px">Les données sont enregistrées dans ce navigateur. Exporte-les pour les garder ou les déplacer.</p><div class="a-acts"><button class="btn soft" type="button" data-a="export">Exporter (JSON)</button><label class="btn soft" for="imp">Importer</label><input class="sr" id="imp" type="file" accept="application/json,.json" data-a-import><button class="btn danger" type="button" data-a="reset">Réinitialiser le catalogue</button></div></div>'
    +'<div class="ap"><h2>Transporteurs (colis)</h2><p class="a-sub" style="margin:0 0 6px">Yalidine, ZR Express et Anderson Delivery : crée les colis et suis-les depuis la fiche d\u2019une commande. Les clés API se mettent dans le fichier .env du serveur, jamais ici.</p>'+carrRows()+'</div>'
   +'</div></div>';
}
function carrRows(){
  if(CARR===null){ ensureCarr().then(()=>{ if(route.path==='/admin/settings') render(); }); return '<p class="a-empty">Chargement…</p>'; }
  const row=(key,name,hint)=>'<div class="carr-row"><div><b>'+name+'</b><p class="hint" style="margin:3px 0 0">'+hint+'</p></div>'
    +'<div class="a-acts"><b class="'+(CARR[key]?'mv-up':'mut')+'">'+(CARR[key]?'Configuré':'Non configuré')+'</b>'
    +'<button class="btn soft sm" type="button" data-a="carr-test" data-c="'+key+'"'+(CARR[key]?'':' disabled')+'>Tester la connexion</button></div></div>';
  return row('yalidine','Yalidine','Clés YALIDINE_API_ID et YALIDINE_API_TOKEN dans .env du serveur.')
    +row('zr','ZR Express','Clés ZREXPRESS_API_KEY et ZREXPRESS_TENANT_ID dans .env du serveur.')
    +row('anderson','Anderson Delivery','Clé ANDERSON_API_TOKEN dans .env du serveur (plateforme Ecotrack).');
}
function saveSettings(fm){
  const g=n=>String(fm.elements.namedItem(n).value).trim(), e=$('#stf-e');
  const wa=g('swa').replace(/\D/g,''), home=parseInt(g('shome'),10), desk=parseInt(g('sdesk'),10);
  const api=g('sapi').replace(/\/+$/,'');
  let m='';
  if(g('sname').length<2) m='Le nom de la boutique est obligatoire.';
  else if(wa.length<9||wa.length>15) m='Numéro WhatsApp invalide (9 à 15 chiffres, sans « + »).';
  else if(g('sig')&&!/^https?:\/\//i.test(g('sig'))) m='Le lien Instagram doit commencer par https://';
  else if(api&&!/^https?:\/\/.+/i.test(api)) m='L\u2019URL du backend doit commencer par http:// ou https://';
  else if(!(home>=0)||!(desk>=0)) m='Les tarifs de livraison doivent être des nombres.';
  if(m){ e.textContent=m; e.hidden=false; return; }
  e.hidden=true;
  STORE.name=g('sname'); STORE.whatsapp=wa; STORE.instagram=g('sig'); SHIP.home=home; SHIP.stopdesk=desk;
  API_BASE=api;
  try{ if(api) localStorage.setItem('rs_api_base',api); else localStorage.removeItem('rs_api_base'); }catch(x){}
  ordSynced=false;
  if(persist()){ applyLang(); renderFoot(); render(); toast('Paramètres enregistrés'); pushSettings({store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk}}).catch(syncFail); }
}
function saveHero(fm){
  const ids=[];
  for(let i=0;i<7;i++){ const el=fm.elements.namedItem('hero'+i); if(el&&el.value&&byId(el.value)) ids.push(el.value); }
  if(!ids.length){ toast('Choisis au moins un volume'); return; }
  HERO=ids;
  if(persist()){ render(); toast('Bannière d\u2019accueil mise à jour'); pushHero().catch(syncFail); }
}
function savePass(fm){
  const g=n=>String(fm.elements.namedItem(n).value), e=$('#pwf-e');
  let m='';
  if(g('np').length<4) m='Le nouveau mot de passe doit avoir 4 caractères minimum.';
  else if(g('np')!==g('np2')) m='La confirmation ne correspond pas.';
  if(m){ e.textContent=m; e.hidden=false; return; }
  const cp=g('cp'), np=g('np');
  apiReq('/api/auth/change-password',{method:'POST',body:{currentPassword:cp,newPassword:np}})
    .then(()=>{ fm.reset(); e.hidden=true; toast('Mot de passe modifié'); })
    .catch(x=>{ e.textContent=(x&&x.body&&x.body.error)||'Mot de passe actuel incorrect.'; e.hidden=false; });
}
function importFile(f){
  if(!f) return;
  const fr=new FileReader();
  fr.onload=()=>{
    let d; try{ d=JSON.parse(fr.result); }catch(x){ toast('Fichier invalide'); return; }
    if(!d||!Array.isArray(d.series)){ toast('Sauvegarde non reconnue'); return; }
    amConfirm('Importer cette sauvegarde ?',d.series.length+' série(s) remplaceront le catalogue actuel.','Importer',()=>{
      SERIES=d.series; SERIES.forEach(normSeries);
      if(Array.isArray(d.soon)) SOON=d.soon;
      if(Array.isArray(d.hero)&&d.hero.length) HERO=d.hero.map(String);
      if(d.homesec&&typeof d.homesec==='object') Object.assign(HOMESEC,d.homesec);
      if(d.store&&typeof d.store==='object') Object.assign(STORE,d.store);
      if(d.ship&&typeof d.ship==='object') Object.assign(SHIP,d.ship);
      if(Array.isArray(d.orders)){ orders=d.orders; saveOrders(); }
      persist(); rebuild(); applyLang(); renderFoot(); render(); toast('Sauvegarde importée');
      pushStoreAll().catch(syncFail);
    });
  };
  fr.readAsText(f);
}

/* ---- Événements admin ---- */
document.addEventListener('click',e=>{
  if(e.target.id==='am'){ amClose(); return; }
  const b=e.target.closest('[data-a]'); if(!b) return;
  const a=b.dataset.a, k=b.dataset.k;
  if(a==='logout'){ admOK=false; ordSynced=false; try{ sessionStorage.removeItem('rs_admin'); sessionStorage.removeItem('rs_session'); }catch(x){} go('/'); return; }
  if(a==='am-x'){ amClose(); return; }
  if(a==='am-ok'){ const f=amCb; amClose(); if(f) f(); return; }
  if(a==='homesec'){ if(k in HOMESEC){ HOMESEC[k]=!HOMESEC[k]; if(persist()){ render(); toast(HOMESEC[k]?'Section affichée':'Section masquée'); pushSettings({homesec:{[k]:HOMESEC[k]}}).catch(syncFail); } } return; }
  if(a==='feat'){ const s=SERIES.find(x=>x.k===k); if(s){ s.feat=!s.feat; persist(); $('#atb').innerHTML=prodRows(); toast(s.feat?'Ajoutée aux séries populaires':'Retirée des séries populaires'); pushSeries(s).catch(syncFail); } return; }
  if(a==='dup'){
    const s=SERIES.find(x=>x.k===k); if(!s) return;
    const c=JSON.parse(JSON.stringify(s)); c.name=s.name+' (copie)'; c.feat=false;
    do{ c.k=(s.k.replace(/[^a-z0-9]/g,'').slice(0,8)||'s')+Math.random().toString(36).slice(2,5); }while(SERIES.some(x=>x.k===c.k));
    SERIES.unshift(c); persist(); rebuild(); render(); toast('Série dupliquée'); pushNewSeries(c).catch(syncFail); return;
  }
  if(a==='del'){
    const s=SERIES.find(x=>x.k===k); if(!s) return;
    amConfirm('Supprimer cette série ?','\u00ab '+s.name+' \u00bb et ses '+s.vols.length+' volume(s) seront retirés de la boutique.','Supprimer',()=>{ SERIES=SERIES.filter(x=>x.k!==k); delete AD.sel[k]; persist(); rebuild(); render(); toast('Série supprimée'); pushDelSeries(k).catch(syncFail); });
    return;
  }
  if(a==='clear-img'){ setImg(b.dataset.fld,''); return; }
  if(a==='promo-all'){ const all=SERIES.every(s=>AD.sel[s.k]); SERIES.forEach(s=>{ AD.sel[s.k]=!all; }); render(); return; }
  if(a==='promo-apply'){
    const p=parseInt($('#ppct').value,10), ks=promoKeys();
    if(!(p>=1&&p<=90)){ toast('Entre une réduction entre 1 et 90 %'); return; }
    if(!ks.length){ toast('Coche au moins une série'); return; }
    const changed=SERIES.filter(s=>AD.sel[s.k]);
    changed.forEach(s=>{ const base=s.old||s.price; let np=Math.max(10,Math.round(base*(100-p)/100/10)*10); if(np>=base) np=Math.max(10,base-10); s.old=base; s.price=np; });
    persist(); rebuild(); render(); toast('Promotion appliquée à '+ks.length+' série(s)');
    Promise.all(changed.map(pushSeries)).catch(syncFail); return;
  }
  if(a==='promo-clear'){
    const ks=promoKeys(); if(!ks.length){ toast('Coche au moins une série'); return; }
    const changed=SERIES.filter(s=>AD.sel[s.k]&&s.old);
    changed.forEach(s=>{ s.price=s.old; s.old=0; });
    persist(); rebuild(); render(); toast('Promotion retirée');
    Promise.all(changed.map(pushSeries)).catch(syncFail); return;
  }
  if(a==='promo-row'){ const s=SERIES.find(x=>x.k===k); if(s&&s.old){ s.price=s.old; s.old=0; persist(); rebuild(); render(); toast('Promotion retirée'); pushSeries(s).catch(syncFail); } return; }
  if(a==='soon-new'){ soonForm(-1); return; }
  if(a==='soon-edit'){ soonForm(+b.dataset.i); return; }
  if(a==='soon-del'){
    const i=+b.dataset.i, s=SOON[i]; if(!s) return;
    amConfirm('Supprimer cette sortie ?','\u00ab '+s.name+' \u00bb sera retirée de la section « Bientôt ».','Supprimer',()=>{ SOON.splice(i,1); persist(); render(); toast('Sortie supprimée'); pushSoon().catch(syncFail); });
    return;
  }
  if(a==='ost'){ AD.ost=b.dataset.v; render(); return; }
  if(a==='odet'){ const o=orders.find(x=>x.id===b.dataset.id); if(o) ordModal(o); return; }
  if(a==='px-create'||a==='px-go'){
    const id=b.dataset.id, c=b.dataset.c;
    let sid=null;
    if(a==='px-go'){ const sl=$('#px-stop'); sid=sl?sl.value:null; if(!sid) return; }
    const o=orders.find(x=>x._srvId===id); if(!o) return;
    b.disabled=true; const lbl=b.textContent; b.textContent='Création…';
    apiReq('/api/orders/'+encodeURIComponent(id)+'/parcel',{method:'POST',auth:true,body:sid?{carrier:c,stopdeskId:sid}:{carrier:c},timeout:45000})
      .then(d=>{
        if(d&&d.needStops){ PX={id:id,stops:Array.isArray(d.stops)?d.stops:[],c:c}; ordModal(o); toast('Choisis le point relais'); return; }
        PX=null;
        Object.assign(o,{carrier:(d&&d.carrier)||c,tracking:(d&&d.tracking)||'',tracking_status:(d&&d.status)||'',label_url:(d&&d.label)||''});
        saveOrders(); ordModal(o); toast('Colis créé \u00b7 '+(o.tracking||''));
      })
      .catch(e=>{ b.disabled=false; b.textContent=lbl; toast((e.body&&e.body.error)||'Création impossible ('+e.message+')'); });
    return;
  }
  if(a==='px-refresh'){
    const id=b.dataset.id, o=orders.find(x=>x._srvId===id); if(!o) return;
    b.disabled=true; b.textContent='…';
    apiReq('/api/orders/'+encodeURIComponent(id)+'/tracking',{auth:true,timeout:20000})
      .then(d=>{ if(d&&d.status){ o.tracking_status=d.status; saveOrders(); } ordModal(o); toast('Suivi : '+(o.tracking_status||'—')); })
      .catch(e=>{ b.disabled=false; b.textContent='Actualiser le suivi'; toast((e.body&&e.body.error)||'Suivi indisponible'); });
    return;
  }
  if(a==='px-label'){
    const id=b.dataset.id, o=orders.find(x=>x._srvId===id); if(!o) return;
    b.disabled=true; b.textContent='…';
    apiReq('/api/orders/'+encodeURIComponent(id)+'/label',{method:'POST',auth:true,timeout:30000})
      .then(d=>{ if(d&&d.url){ o.label_url=d.url; saveOrders(); } ordModal(o); if(o.label_url){ if(/^data:/i.test(o.label_url)){ try{ const bin=atob(o.label_url.split(',')[1]||''); const u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i); const bu=URL.createObjectURL(new Blob([u],{type:'application/pdf'})); window.open(bu,'_blank','noopener'); setTimeout(()=>URL.revokeObjectURL(bu),60000); }catch(x){ toast('Étiquette téléchargée'); } } else window.open(o.label_url,'_blank','noopener'); } toast('Étiquette prête'); })
      .catch(e=>{ b.disabled=false; b.textContent='Étiquette'; toast((e.body&&e.body.error)||'Étiquette impossible'); });
    return;
  }
  if(a==='px-cancel'){
    const id=b.dataset.id, o=orders.find(x=>x._srvId===id); if(!o||!o.tracking) return;
    const cn=o.carrier==='anderson'?'Anderson Delivery':(o.carrier==='yalidine'?'Yalidine':'ZR Express');
    amConfirm('Annuler le colis ?','Le colis '+o.tracking+' sera supprimé chez '+cn+'. Si le transporteur l\u2019a déjà validé, l\u2019annulation sera refusée.','Annuler le colis',()=>{
      b.disabled=true; b.textContent='Annulation…';
      apiReq('/api/orders/'+encodeURIComponent(id)+'/cancel-parcel',{method:'POST',auth:true,timeout:30000})
        .then(()=>{ Object.assign(o,{carrier:'',tracking:'',tracking_status:'',label_url:''}); saveOrders(); ordModal(o); toast('Colis annulé'); })
        .catch(e=>{ b.disabled=false; b.textContent='Annuler le colis'; toast((e.body&&e.body.error)||'Annulation impossible'); });
    });
    return;
  }
  if(a==='carr-test'){
    const c=b.dataset.c; b.disabled=true; const lbl=b.textContent; b.textContent='Test…';
    apiReq('/api/orders/carriers/test',{method:'POST',auth:true,body:{carrier:c},timeout:30000})
      .then(d=>{ b.disabled=false; b.textContent=lbl; toast((d&&d.msg)||'Connexion OK'); })
      .catch(e=>{ b.disabled=false; b.textContent=lbl; toast((e.body&&e.body.error)||'Test impossible'); });
    return;
  }
  if(a==='odel'){
    const id=b.dataset.id, o=orders.find(x=>x.id===id);
    amConfirm('Supprimer cette commande ?','La commande '+id+' sera supprimée définitivement.','Supprimer',()=>{
      orders=orders.filter(x=>x.id!==id); saveOrders(); render(); toast('Commande supprimée');
      if(o&&o._srvId) apiReq('/api/orders/'+encodeURIComponent(o._srvId),{method:'DELETE',auth:true}).catch(()=>toast('Suppression non synchronisée avec le serveur'));
    });
    return;
  }
  if(a==='ocsv'){ if(orders.length) download('commandes-'+new Date().toISOString().slice(0,10)+'.csv',ordersCSV(),'text/csv;charset=utf-8'); return; }
  if(a==='export'){
    download('ray-store-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({version:1,seeded:DEF.series.map(x=>x.k),series:SERIES,soon:SOON,homesec:HOMESEC,hero:HERO,store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk},orders},null,2),'application/json');
    toast('Sauvegarde téléchargée'); return;
  }
  if(a==='reset'){
    amConfirm('Réinitialiser le catalogue ?','Les séries, sorties, tarifs et infos de la boutique reviennent aux valeurs d\u2019origine. Les commandes sont conservées.','Réinitialiser',()=>{
      SERIES=JSON.parse(JSON.stringify(DEF.series)); SERIES.forEach(normSeries); SOON=JSON.parse(JSON.stringify(DEF.soon));
      Object.assign(STORE,DEF.store); Object.assign(SHIP,DEF.ship); Object.assign(HOMESEC,DEF.homesec); AD.sel={};
      persist(); rebuild(); applyLang(); renderFoot(); render(); toast('Catalogue réinitialisé');
      pushStoreAll().catch(syncFail);
    });
    return;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id&&(el.id.indexOf('hero-')===0||el.id.indexOf('col-')===0)){ const it=el.value?byId(el.value):null; const row=el.closest('.imgrow'); const box=row&&row.querySelector('.imgprev'); if(box) box.innerHTML=it?itemCover(it):'<span>Aucune</span>'; return; }
  if(el.dataset.a==='movf'){ MOV_K=el.value||''; MOV=null; render(); return; }
  if(el.dataset.a==='ptype'){ AD.ptype=el.value||'all'; render(); return; }
  if(el.dataset.aStatus){ const o=orders.find(x=>x.id===el.dataset.aStatus); if(o){ o.status=el.value; saveOrders(); render(); toast('Statut mis à jour'); if(o._srvId){ apiReq('/api/orders/'+encodeURIComponent(o._srvId)+'/status',{method:'PATCH',auth:true,body:{status:o.status,notes:o.notes||''}}).catch(()=>toast('Statut non synchronisé avec le serveur')); } } return; }
  if(el.dataset.aSel!==undefined){ AD.sel[el.dataset.aSel]=el.checked; return; }
  if(el.id==='atype'){ AD.type=el.value; $('#atb').innerHTML=prodRows(); return; }
  if(el.id==='astock'){ AD.stock=el.value; $('#atb').innerHTML=prodRows(); return; }
  if(el.dataset.aFile){
    const f=el.files&&el.files[0], name=el.dataset.aFile; if(!f) return;
    const maxW=name==='art'?1200:1000, type=name==='art'?'image/webp':'image/jpeg';
    toast('Téléversement de l\u2019image…');
    uploadImage(f,maxW,type).then(u=>{ setImg(name,u); toast(u&&u.indexOf('data:')===0?'Image locale (Cloudinary indisponible)':'Image téléversée'); }).catch(()=>toast('Image illisible'));
    el.value='';
    return;
  }
  if(el.id&&el.id.indexOf('lnk-')===0){ setImg(el.id.slice(4),el.value.trim(),true); return; }
  if(el.name==='type'&&el.closest&&el.closest('#sf')){ const st=document.querySelector('#sf input[name="style"]'); if(st) st.value=el.value; const tg=$('#sf-type'); if(tg) tg.removeAttribute('aria-invalid'); sfPreview(); return; }
  if(el.dataset.aImport!==undefined){ importFile(el.files&&el.files[0]); el.value=''; return; }
});
document.addEventListener('input',e=>{
  if(e.target.id==='aq'){ AD.q=e.target.value; $('#atb').innerHTML=prodRows(); }
  else if(e.target.id==='admQ'){
    const q=e.target.value.trim().toLowerCase();
    document.querySelectorAll('.sidebar nav .item').forEach(a=>{ a.hidden=!!q && a.dataset.lbl.indexOf(q)===-1; });
  }
  else if(e.target.closest&&e.target.closest('#sf')){ if(e.target.getAttribute&&e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); const eb=$('#sf-err'); if(eb) eb.hidden=true; const gc=$('#sf-gchips'); if(gc&&e.target.name==='genre') gc.removeAttribute('aria-invalid'); sfPreview(); }
});
document.addEventListener('submit',e=>{
  const f=e.target;
  if(f.id==='lg'){
    e.preventDefault();
    const inp=$('#lg-p'), sub=f.querySelector('button[type="submit"]'), pass=inp.value;
    if(sub) sub.disabled=true;
    (async()=>{
      let ok=false, errMsg='';
      try{
        const d=await apiReq('/api/auth/login',{method:'POST',body:{password:pass}});
        if(d&&d.token){ try{ sessionStorage.setItem('rs_session',d.token); }catch(x){} ok=true; }
      }catch(x){
        errMsg=(x&&x.body&&x.body.error)||'Connexion impossible : serveur injoignable.';
      }
      if(ok){
        admOK=true;
        try{ sessionStorage.setItem('rs_admin','1'); }catch(x){}
        ordSynced=false;
        render();
        refreshAll();
      }else{
        const em=$('#lg-e');
        if(em&&errMsg) em.textContent=errMsg;
        em.hidden=false; inp.setAttribute('aria-invalid','true'); inp.focus();
        if(sub) sub.disabled=false;
      }
    })();
    return;
  }
  else if(f.id==='sf'){ e.preventDefault(); saveSeries(f); }
  else if(f.id==='soonf'){ e.preventDefault(); saveSoon(f); }
  else if(f.id==='stf'){ e.preventDefault(); saveSettings(f); }
  else if(f.id==='herof'){ e.preventDefault(); saveHero(f); }
  else if(f.id==='pwf'){ e.preventDefault(); savePass(f); }
});


/* ================= Routeur ================= */
function parseHash(){
  const h=(location.hash||'').slice(1);
  const fb=(location.pathname||'/')+(location.hash?'':(location.search||''));
  const raw=forcedRaw!==null?forcedRaw:(h||fb||'/');
  const i=raw.indexOf('?'), path=(i<0?raw:raw.slice(0,i))||'/', q={};
  if(i>=0) raw.slice(i+1).split('&').forEach(p=>{ if(!p)return; const kv=p.split('='); try{q[decodeURIComponent(kv[0])]=decodeURIComponent(kv[1]||'');}catch(e){} });
  return {path,q,raw};
}
function sync(){
  const r=parseHash();
  try{
    const cur=(location.pathname||'/')+(location.search||'');
    if(location.hash||cur!==r.raw) history.replaceState(null,'',r.raw);
  }catch(e){}
  if(r.raw===curRaw) return;
  curRaw=r.raw; route=r;
  if(r.path==='/catalogue') F=newF(r.q);
  render(); window.scrollTo(0,0);
  const app=$('#app'); if(app&&app.focus) app.focus({preventScroll:true});
}
function go(raw){ forcedRaw=raw; try{ location.hash='#'+raw; }catch(e){} sync(); }
window.addEventListener('hashchange',()=>{ forcedRaw=null; sync(); });
window.addEventListener('popstate',()=>{ forcedRaw=null; sync(); });
const SPA_ROUTES=['/','/catalogue','/cart','/checkout','/favorites','/shipping'];
const ADMIN_ROUTES=['/admin','/admin/products','/admin/new','/admin/new/book','/admin/new/goods','/admin/promos','/admin/soon','/admin/orders','/admin/movements','/admin/settings'];
function isKnownRoute(p){
  if(SPA_ROUTES.indexOf(p)>=0||ADMIN_ROUTES.indexOf(p)>=0) return true;
  if(p.indexOf('/admin/edit/')===0&&p.length>12) return true;
  return false;
}
function applySeo(){
  if(document.body.classList.contains('adm')) return;
  const defD='RayStore — mangas et goodies en Algérie. Paiement à la livraison, livraison rapide partout en Algérie.';
  const OG_DEF='https://raystore.space/p/og-banner.png?v=4';
  let ti=t('title'), de=defD, img=OG_DEF, url=location.origin+location.pathname+location.search;
  const p=route.path;
  if(p.indexOf('/p/')===0){
    const it=byId(p.slice(3));
    if(it){
      const st=Math.max(0,+it.s.stock||0);
      const syn=it.s.desc?String(it.s.desc).replace(/\s+/g,' ').trim():'';
      ti=itemTitle(it)+' | '+STORE.name;
      de=(syn?syn+' — ':'')+'Prix : '+fmt(it.price)+' · '+(st>0?('En stock ('+st+' exemplaires)'):'Épuisé')+'. Paiement à la livraison en Algérie.';
      if(it.s.img&&/^https?:\/\//.test(it.s.img)) img=it.s.img;
      url=location.origin+location.pathname;
    }else{
      ti='Page introuvable — '+STORE.name;
      de="La page demandée n'existe pas ou n'est plus disponible.";
    }
  }else if(!isKnownRoute(p)){
    ti='Page introuvable — '+STORE.name;
    de="La page demandée n'existe pas ou n'est plus disponible.";
  }
  document.title=ti;
  const dm=document.querySelector('meta[name="description"]'); if(dm) dm.setAttribute('content',de);
  const set=(sel,v)=>{ const m=document.querySelector(sel); if(m) m.setAttribute('content',v); };
  set('meta[property="og:title"]',ti); set('meta[property="og:description"]',de);
  set('meta[property="og:image"]',img);
  set('meta[property="og:url"]',url);
}
function render(){
  const p=route.path; let html, home=false;
  const isAd=p==='/admin'||p.indexOf('/admin/')===0;
  clearInterval(flipT);
  document.body.classList.remove('flock');
  document.body.classList.toggle('adm',isAd);
  document.body.classList.toggle('hide-fab-m',p==='/catalogue'||p==='/favorites'||p==='/cart'||p==='/checkout');
  document.title=isAd?'Admin \u2014 '+STORE.name:t('title');
  /* Premier chargement sans cache : squelette, jamais le catalogue de démo. */
  if(!isAd && !BOOTED && !HAS_CACHE){
    $('#app').innerHTML=viewSkeleton();
    renderFoot(); updateHdr(); applySeo();
    return;
  }
  if(isAd){
    if(!isKnownRoute(p)){ html=viewNotFound(); }
    else{
      if(!ordSynced){ ordSynced=true; syncOrders().then(()=>{ const q=route.path; if(q==='/admin'||q.indexOf('/admin/')===0) render(); }); }
      html=admView(p);
    }
  }
  else if(p==='/catalogue'){ if(!F) F=newF(route.q); html=(!ITEMS.length&&BOOTED)?emptyCat():viewCatalogue(); }
  else if(p==='/cart') html=viewCart();
  else if(p==='/checkout') html=viewCheckout();
  else if(p==='/favorites') html=viewFavs();
  else if(p==='/shipping') html=viewShipping();
  else if(p.indexOf('/p/')===0 && byId(p.slice(3))) html=viewProduct(p.slice(3));
  else if(p==='/'){ html=viewHome(); home=true; }
  else html=viewNotFound();
  $('#app').innerHTML=html;
  if(p==='/catalogue') syncCat();
  sfPreview();
  renderFoot(); updateHdr();
  if(home) startFlip();
  if(isAd){ const l=$('#lg-p'); if(l) l.focus(); }
  applySeo();
  if(p==='/checkout') mountTurnstile();
}
function updateHdr(){
  const n=cartCount(), b=$('#cartN'); b.hidden=n===0; b.textContent=n;
  let key=route.path==='/catalogue'?(route.q.type||(route.q.promo?'promo':'catalogue')):''; if(isGood(key)) key='goods';
  $$('#nav a').forEach(a=>{ if(a.dataset.nav===key) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
}
function applyLang(){
  const r=document.documentElement; r.lang=lang; r.dir=lang==='ar'?'rtl':'ltr'; document.title=t('title');
  $$('[data-i18n]').forEach(e=>{e.textContent=t(e.dataset.i18n);});
  $$('[data-i18n-ph]').forEach(e=>{e.placeholder=t(e.dataset.i18nPh);});
  $$('[data-i18n-aria]').forEach(e=>{e.setAttribute('aria-label',t(e.dataset.i18nAria));});
  const lb=$('#btnLang'); lb.textContent=t('lang_btn'); lb.setAttribute('aria-label',t('a_lang'));
  const lm=$('#btnLangM'); if(lm){ lm.querySelector('.nl-name').textContent=t('a_lang'); lm.querySelector('.nl-pill').textContent=t('lang_btn'); lm.setAttribute('aria-label',t('a_lang')); }
  $('#wa').href='https://wa.me/'+STORE.whatsapp;
  const lt=$('.hdr .logo-t'); if(lt) lt.textContent=STORE.name;
  if($('#sm').hidden===false) smRender();
}


/* ================= Recherche admin : ouverture animée ================= */
function scryOpen(w){ w.dataset.state='open'; const b=w.querySelector('.scry-btn'); b.setAttribute('aria-expanded','true'); b.setAttribute('aria-label','Fermer la recherche'); const i=w.querySelector('input'); setTimeout(()=>{ try{ i.focus({preventScroll:true}); }catch(x){ i.focus(); } },280); }
function scryClose(w){ const i=w.querySelector('input'); if(i.value){ i.value=''; i.dispatchEvent(new Event('input',{bubbles:true})); } w.dataset.state='closed'; const b=w.querySelector('.scry-btn'); b.setAttribute('aria-expanded','false'); b.setAttribute('aria-label','Rechercher'); i.blur(); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.scry-btn'); if(!b) return; const w=b.closest('.scry'); if(w.dataset.state==='open') scryClose(w); else scryOpen(w); });
document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return; const w=e.target.closest&&e.target.closest('.scry'); if(w&&w.dataset.state==='open'){ scryClose(w); w.querySelector('.scry-btn').focus(); } });
document.addEventListener('focusout',e=>{ const w=e.target.closest&&e.target.closest('.scry'); if(!w) return; setTimeout(()=>{ if(w.isConnected && w.dataset.state==='open' && !w.contains(document.activeElement) && !w.querySelector('input').value){ w.dataset.state='closed'; const b=w.querySelector('.scry-btn'); b.setAttribute('aria-expanded','false'); b.setAttribute('aria-label','Rechercher'); } },160); });

/* ================= Actions ================= */
let toastT;
function toast(m){ const e=$('#toast'); e.textContent=m; e.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('on'),1800); }
function cartToast(id){
  const box=$('#toasts'), it=byId(id); if(!box||!it) return;
  if(box.children.length>=4) box.removeChild(box.firstChild);
  const el=document.createElement('div');
  el.className='tcard';
  el.innerHTML='<p class="tcard-t">'+esc(itemTitle(it))+'<small>'+t('toast_cart')+' \u00d7'+(cart[id]||1)+'</small></p>'
    +'<button class="tcard-x" type="button" aria-label="'+t('remove')+'"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  box.appendChild(el);
  requestAnimationFrame(()=>el.classList.add('on'));
  const kill=()=>{ el.classList.remove('on'); setTimeout(()=>el.remove(),340); };
  const to=setTimeout(kill,1800);
  el.querySelector('.tcard-x').addEventListener('click',()=>{ clearTimeout(to); kill(); });
}
function addCart(id,n){
  const it=byId(id), st=it?Math.max(0,+it.s.stock||0):0;
  if(st<=0){ toast(t('oos_msg')); return; }
  const cur=cart[id]||0, q=n||1;
  if(cur>=st){ toast(t('stock_msg',{n:st})); return; }
  if(cur+q>st) toast(t('stock_msg',{n:st}));
  cart[id]=Math.min(st,cur+q); save(); updateHdr(); cartToast(id); const n2=$('#cartN'); if(n2){ n2.classList.remove('bump'); void n2.offsetWidth; n2.classList.add('bump'); }
}
function atcFx(b){
  if(b.classList.contains('go')) return;
  b.style.setProperty('--w',b.offsetWidth+'px');
  b.style.setProperty('--d',document.documentElement.dir==='rtl'?-1:1);
  b.classList.add('go');
  setTimeout(()=>b.classList.remove('go'),b.classList.contains('atc')?2300:1550);
}
function toggleFav(id){
  const i=favs.indexOf(id); if(i<0){favs.push(id);toast(t('toast_fav'));}else{favs.splice(i,1);toast(t('toast_unfav'));}
  save();
  $$('[data-fav="'+id+'"]').forEach(b=>b.setAttribute('aria-pressed',String(favs.includes(id))));
  if(route.path==='/favorites') render();
}
const app=$('#app');
app.addEventListener('click',e=>{
  let b;
  { const fp=$('#fpanel'); if(fp&&fp.open&&!e.target.closest('#fpanel')) fp.removeAttribute('open'); }
  if((b=e.target.closest('.fan .fc'))){ if(Date.now()<fanSwipeAt) return; return fanTurn(b); }
  if((b=e.target.closest('[data-pq]'))){
    const out=$('#pdQty'), add=$('#pdAdd'); if(!out||!add) return;
    const max=+add.dataset.max||99; let q=+out.textContent||1;
    q=b.dataset.pq==='+'?Math.min(max,q+1):Math.max(1,q-1);
    out.textContent=q;
    const l=add.querySelector('.atc-l'); if(l) l.textContent=t('p_add')+' \u2014 '+fmt((+add.dataset.price||0)*q);
    return;
  }
  if((b=e.target.closest('.pd-tab'))){
    const sec=b.closest('section'); if(!sec) return;
    sec.querySelectorAll('.pd-tab').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
    sec.querySelectorAll('.pd-panel').forEach(p=>{ p.hidden=p.id!==b.getAttribute('aria-controls'); });
    return;
  }
  if((b=e.target.closest('[data-add]'))){
    atcFx(b);
    const o=b.id==='pdAdd'?$('#pdQty'):null, q=o?Math.max(1,+o.textContent||1):1;
    addCart(b.dataset.add,q);
    if(o){ o.textContent='1'; const l=b.querySelector('.atc-l'); if(l) l.textContent=t('p_add')+' \u2014 '+fmt(+b.dataset.price||0); }
    return;
  }
  if((b=e.target.closest('[data-fav]'))) return toggleFav(b.dataset.fav);
  if((b=e.target.closest('[data-flip]'))){ const o=b.classList.toggle('on'); b.setAttribute('aria-pressed',String(o)); return; }
  if((b=e.target.closest('[data-inc]'))){ const id=b.dataset.inc, it=byId(id), st=it?Math.max(0,+it.s.stock||0):99; if(cart[id]<st) cart[id]++; else toast(t('stock_msg',{n:st})); save(); render(); return; }
  if((b=e.target.closest('[data-dec]'))){ const id=b.dataset.dec; cart[id]--; if(cart[id]<=0) delete cart[id]; save(); render(); return; }
  if((b=e.target.closest('[data-rm]'))){ delete cart[b.dataset.rm]; save(); render(); return; }
  if((b=e.target.closest('[data-f]'))){
    const k=b.dataset.f,v=b.dataset.v;
    if(k==='genre'){ if(v==='all') F.genre=[]; else{ const i=F.genre.indexOf(v); if(i<0) F.genre.push(v); else F.genre.splice(i,1); } }
    else if(k==='promo') F.promo=!F.promo; else { F[k]=v; if(k==='type') F.turl=''; }
    F.page=1; return syncCat();
  }
  if(e.target.closest('#freset')||e.target.closest('#creset2')){ F=newF({}); render(); return; }
  if(e.target.closest('#fclose')){ const p=$('#fpanel'); if(p) p.removeAttribute('open'); return; }
  if(e.target.closest('#cmore')){ F.page++; return syncCat(); }
});
let _catT=null;
app.addEventListener('input',e=>{
  if(e.target.id==='cq'){ F.q=e.target.value; F.page=1; clearTimeout(_catT); _catT=setTimeout(syncCat,120); }
});
app.addEventListener('change',e=>{
  if(e.target.id==='rmin'||e.target.id==='rmax'){
    let v=Math.round(+e.target.value);
    if(isNaN(v)||!e.target.value) v=(e.target.id==='rmin'?PMIN:PMAX);
    if(e.target.id==='rmin') F.min=Math.max(PMIN,Math.min(v,F.max));
    else F.max=Math.min(PMAX,Math.max(v,F.min));
    F.page=1; syncCat();
  }
});
app.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('fc')){ e.preventDefault(); fanTurn(e.target); }
});
app.addEventListener('change',e=>{
  const id=e.target.id;
  if(id==='csort'){ F.sort=e.target.value; F.page=1; syncCat(); }
  else if(id==='cseries'){ F.series=e.target.value; F.page=1; syncCat(); }
  else if(id==='cwil'){ if(e.target.value){ wilaya=e.target.value; save(); refreshShip(); } }
  else if(id==='f-wil'){ if(e.target.value){ wilaya=e.target.value; save(); refreshShip(); } setErr('wil',''); }
  else if(e.target.name==='ship'){ shipM=e.target.value; $('#ckShip').textContent=fmt(shipCost()); $('#ckTot').textContent=fmt(cartSum()+shipCost()); }
});
app.addEventListener('submit',e=>{ if(e.target.id==='order'){ e.preventDefault(); submitOrder(); } });
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#/"]'); if(!a) return;
  e.preventDefault(); go(a.getAttribute('href').slice(1));
});
const switchLang=()=>{ lang=lang==='fr'?'ar':'fr'; try{localStorage.setItem('rs_lang',lang);}catch(e){} applyLang(); render(); };
$('#btnLang').addEventListener('click',switchLang);
$('#btnLangM').addEventListener('click',()=>{ switchLang(); const h=$('#hdr'); if(h.classList.contains('menu-open')) $('#btnMenu').click(); });

/* ---- Recherche ---- */
const sm=$('#sm'), smq=$('#smq'); let smSel=0, smList=[];
const setInert=v=>['#hdr','#app','#foot','#wa'].forEach(s=>{ $(s).inert=v; });
function smOpen(){ lastFocus=document.activeElement; sm.hidden=false; setInert(true); smq.value=''; smSel=0; smRender(); smq.focus(); }
function smClose(){ sm.hidden=true; setInert(false); if(lastFocus&&lastFocus.focus) lastFocus.focus(); }
function smRender(){
  const q=smq.value.trim();
  smList=ITEMS.filter(it=>q&&qHit(itemHay(it),q)).slice(0,8);
  if(smSel>=smList.length) smSel=0;
  let body;
  if(q){
    body=smList.length?smList.map((it,i)=>'<li role="option" id="smo'+i+'" data-i="'+i+'" aria-selected="'+(i===smSel)+'"><span class="th">'+itemCover(it)+'</span><span class="m"><b>'+esc(itemTitle(it))+'</b><small>'+esc(it.s.name)+' \u00b7 '+esc(it.s.genres&&it.s.genres[0]?t('g_'+it.s.genres[0]):t('ty_'+it.s.type))+'</small></span><span class="p">'+fmt(it.price)+'</span></li>').join(''):'<li class="sm-none" role="presentation">'+esc(t('sm_none',{q:q}))+'</li>';
  }
  else{
    const sugs=[['#/catalogue',t('all_popular')],['#/catalogue?promo=1',t('nav_promo')],['#/catalogue?type=manga',t('nav_manga')],['#/catalogue?type=manhwa',t('nav_manhwa')],['#/catalogue?type=novel',t('nav_novel')],['#/catalogue?type=goods',t('nav_goods')]];
    body='<li class="sgrp" role="presentation">'+esc(t('sm_sug'))+'</li>'
      +sugs.map(s=>'<li role="presentation"><a class="sug" href="'+s[0]+'">'+esc(s[1])+'</a></li>').join('');
  }
  $('#smlist').innerHTML=body;
  smq.setAttribute('aria-activedescendant',smList.length?'smo'+smSel:'');
}
function smPick(i){ const it=smList[i]; if(!it) return; smClose(); go('/p/'+it.id); }
$('#btnSearch').addEventListener('click',smOpen);
$('#smx').addEventListener('click',smClose);
sm.addEventListener('click',e=>{ if(e.target===sm) smClose(); const li=e.target.closest('li[data-i]'); if(li) smPick(+li.dataset.i); });
let _smT=null;
smq.addEventListener('input',()=>{ smSel=0; clearTimeout(_smT); _smT=setTimeout(smRender,100); });
smq.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){ e.preventDefault(); if(smList.length){ smSel=(smSel+1)%smList.length; smRender(); const o=$('#smo'+smSel); if(o) o.scrollIntoView({block:'nearest'}); } }
  else if(e.key==='ArrowUp'){ e.preventDefault(); if(smList.length){ smSel=(smSel-1+smList.length)%smList.length; smRender(); const o=$('#smo'+smSel); if(o) o.scrollIntoView({block:'nearest'}); } }
  else if(e.key==='Enter'){ e.preventDefault(); smPick(smSel); }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('#am').hidden) amClose();
  else if(e.key==='Escape'&&!sm.hidden) smClose();
  else if(e.key==='Escape'&&(($('#fpanel')||{}).open)){ $('#fpanel').removeAttribute('open'); }
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ if(document.body.classList.contains('adm')) return; e.preventDefault(); sm.hidden?smOpen():smClose(); }
});

/* ================= Démarrage ================= */
applyLang();
sync();
refreshAll();
document.addEventListener('click',e=>{ if(e.target.closest('[data-retry]')){ e.preventDefault(); refreshAll(); } });
pushPendingOrders().catch(()=>{});
window.addEventListener('online',()=>{ pushPendingOrders().catch(()=>{}); refreshAll(); });
})();

/* ===== Menu burger ===== */
(function(){
  const h=document.getElementById('hdr'), b=document.getElementById('btnMenu'), nav=document.getElementById('nav');
  if(!h||!b||!nav) return;
  const mq=window.matchMedia('(max-width:1023px)');
  function set(open){
    h.classList.toggle('menu-open',open);
    b.setAttribute('aria-expanded',open?'true':'false');
    if('inert' in nav) nav.inert = mq.matches && !open;
  }
  b.addEventListener('click',e=>{ e.stopPropagation(); set(b.getAttribute('aria-expanded')!=='true'); });
  nav.addEventListener('click',e=>{ if(e.target.closest('a')) set(false); });
  h.addEventListener('click',e=>{ if(e.target===h) set(false); });
  document.addEventListener('click',e=>{ if(!h.contains(e.target)) set(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&h.classList.contains('menu-open')){ set(false); b.focus(); } });
  window.addEventListener('hashchange',()=>set(false));
  (mq.addEventListener?mq.addEventListener('change',()=>set(false)):mq.addListener(()=>set(false)));
  set(false);
})();

/* ===== Sélecteurs personnalisés ===== */
(function(){
  const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const CHK='<span class="ck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  const xesc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const csImg=(sel,o)=>{ try{ if(!sel.hasAttribute('data-csimg')||!window.CSIMG) return null; return window.CSIMG(sel,o)||null; }catch(x){ return null; } };
  let uid=0, cur=null, scrim=null;

  /* garde le libellé à jour quand l'appli fait select.value = … */
  ['value','selectedIndex'].forEach(k=>{
    const d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,k); if(!d||!d.set) return;
    Object.defineProperty(HTMLSelectElement.prototype,k,{configurable:true,enumerable:d.enumerable,get:d.get,
      set(v){ d.set.call(this,v); if(this._cs) this._cs.sync(); }});
  });

  const nameOf=sel=>{
    let n=sel.getAttribute('aria-label'); if(n) return n;
    if(sel.id){ const l=document.querySelector('label[for="'+sel.id+'"]'); if(l) return l.textContent.replace('*','').trim(); }
    return '';
  };

  function enhance(sel){
    if(sel._cs||!sel.parentNode||sel.multiple||sel.size>1) return;
    const id='cs'+(++uid);
    const btn=document.createElement('button');
    btn.type='button'; btn.id=id; btn.className='cs '+sel.className.replace(/\bcs-native\b/g,'').trim();
    if(sel.getAttribute('style')) btn.setAttribute('style',sel.getAttribute('style'));
    btn.setAttribute('aria-haspopup','listbox'); btn.setAttribute('aria-expanded','false');
    btn.innerHTML='<span class="cs-v"></span><span class="cs-ch">'+CHEV+'</span>';
    sel.classList.add('cs-native'); sel.tabIndex=-1; sel.setAttribute('aria-hidden','true');
    sel.parentNode.insertBefore(btn,sel.nextSibling);
    const v=btn.firstChild;

    const api=sel._cs={btn,sel,
      sync(){
        if(!sel.isConnected) return;
        const o=sel.options[sel.selectedIndex];
        v.classList.remove('img');
        v.textContent=o?o.text:'';
        v.classList.toggle('ph',!!o&&o.value===''&&sel.options.length>1);
        btn.disabled=sel.disabled;
        const n=nameOf(sel); if(n) btn.setAttribute('aria-label',n+' : '+(o?o.text:'')); else btn.removeAttribute('aria-label');
        if(sel.getAttribute('aria-invalid')==='true') btn.setAttribute('aria-invalid','true'); else btn.removeAttribute('aria-invalid');
        const dd=sel.getAttribute('aria-describedby'); if(dd) btn.setAttribute('aria-describedby',dd); else btn.removeAttribute('aria-describedby');
      }};
    btn.addEventListener('click',()=>{ cur&&cur.btn===btn?close():open(api); });
    btn.addEventListener('keydown',e=>onKey(e,api));
    sel.addEventListener('focus',()=>btn.focus());
    api.sync();
  }

  /* ---- panneau ---- */
  const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function applyFilter(){
    if(!cur||!cur.q) return;
    const qv=norm(cur.q.value).trim();
    let first=-1, shown=0, lastGrp=null, grpHas=false;
    Array.from(cur.list.children).forEach(el=>{
      if(el.classList.contains('cs-grp')){
        if(lastGrp) lastGrp.hidden=!!qv&&!grpHas;
        lastGrp=el; grpHas=false; el.hidden=!!qv;
        return;
      }
      if(!el.classList.contains('cs-opt')) return;
      const i=+el.dataset.i;
      const ok=!qv||norm(el.textContent).indexOf(qv)>=0;
      el.hidden=!ok;
      if(ok){ shown++; grpHas=true; if(first<0) first=i; }
    });
    if(lastGrp) lastGrp.hidden=!!qv&&!grpHas;
    if(cur.none) cur.none.hidden=!(qv&&shown===0);
    if(first>=0){
      const li=cur.list.querySelector('[data-i="'+cur.act+'"]');
      if(!li||li.hidden) setAct(first,true);
    }
    place();
  }
  function firstVis(){
    if(!cur) return -1;
    for(const el of cur.list.querySelectorAll('.cs-opt')){
      if(!el.hidden&&!cur.items[+el.dataset.i].disabled) return +el.dataset.i;
    }
    return -1;
  }
  function open(api){
    if(api.btn.disabled) return; close(true);
    const {sel,btn}=api, panel=document.createElement('div');
    panel.className='cs-panel'; panel.setAttribute('role','presentation');
    const title=nameOf(sel);
    const showSrch=sel.querySelectorAll('option').length>6;
    let html=(title?'<div class="cs-sh"><b>'+title.replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;')+'</b></div>':'')
      +(showSrch?'<div class="cs-srch"><input type="search" placeholder="Chercher\u2026" aria-label="Chercher une option" autocomplete="off" spellcheck="false"></div>':'')
      +'<ul class="cs-list" role="listbox" tabindex="-1" id="'+btn.id+'-l">';
    const items=[], imgs=[]; let i=0, lastG=null;
    Array.from(sel.children).forEach(ch=>{
      const add=o=>{
        const idx=items.length; const img=csImg(sel,o); items.push(o); imgs.push(img);
        html+='<li class="cs-opt'+(img?' img':'')+(o.value===''&&sel.options.length>1?' ph':'')+'" role="option" id="'+btn.id+'-o'+idx+'" data-i="'+idx+'" aria-selected="'+o.selected+'"'+(o.disabled?' aria-disabled="true"':'')+'><span></span>'+CHK+'</li>';
      };
      if(ch.tagName==='OPTGROUP'){ html+='<li class="cs-grp" role="presentation">'+ch.label.replace(/[<&]/g,'')+'</li>'; Array.from(ch.children).forEach(add); }
      else if(ch.tagName==='OPTION') add(ch);
    });
    if(showSrch) html+='<li class="cs-none" role="presentation" hidden>Aucun résultat</li>';
    html+='</ul>';
    panel.innerHTML=html;
    const list=panel.querySelector('.cs-list');
    panel.querySelectorAll('.cs-opt').forEach((li,k)=>{
      if(imgs[k]){
        const th=document.createElement('span'); th.className='th'; th.setAttribute('aria-hidden','true'); th.innerHTML=imgs[k];
        const sp=li.firstChild; sp.className='cs-tx'; sp.textContent=items[k].text;
        li.insertBefore(th,sp);
      } else li.firstChild.textContent=items[k].text;
    });
    document.body.appendChild(panel);
    if(matchMedia('(max-width:639px)').matches){ scrim=document.createElement('div'); scrim.className='cs-scrim'; document.body.appendChild(scrim); requestAnimationFrame(()=>scrim&&scrim.classList.add('on')); }

    const q=showSrch?panel.querySelector('.cs-srch input'):null;
    cur={api,panel,list,items,act:Math.max(0,items.findIndex(o=>o.selected)),buf:'',bt:0,q,none:panel.querySelector('.cs-none')};
    btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-controls',list.id);
    place(); setAct(cur.act,true);
    requestAnimationFrame(()=>panel.classList.add('on'));

    if(q){
      q.addEventListener('input',applyFilter);
      q.addEventListener('keydown',e=>{
        if(!cur) return;
        const k=e.key;
        if(k==='Escape'){ e.preventDefault(); e.stopPropagation(); close(); btn.focus(); }
        else if(k==='ArrowDown'||k==='ArrowUp'){ e.preventDefault(); if(cur.act>=0) setAct(step(cur.act,k==='ArrowDown'?1:-1),true); }
        else if(k==='Enter'){ e.preventDefault(); let i=cur.act; const li=i>=0?cur.list.querySelector('[data-i="'+i+'"]'):null;
          if(!li||li.hidden||cur.items[i].disabled) i=firstVis(); if(i>=0) pick(i); }
        else if(k==='Tab'){ close(); }
      });
      if(!matchMedia('(max-width:639px)').matches) q.focus({preventScroll:true});
    }
    panel.addEventListener('pointerdown',e=>{ if(e.target.closest&&e.target.closest('.cs-srch')) return; e.preventDefault(); });  // garde le focus sur le bouton
    panel.addEventListener('click',e=>{ const li=e.target.closest('.cs-opt'); if(li) pick(+li.dataset.i); });
    panel.addEventListener('pointermove',e=>{ const li=e.target.closest('.cs-opt'); if(li&&+li.dataset.i!==cur.act) setAct(+li.dataset.i,false); });
  }

  function place(){
    if(!cur) return;
    const {panel,list,api}=cur, r=api.btn.getBoundingClientRect();
    if(matchMedia('(max-width:639px)').matches){ panel.style.cssText=''; list.style.maxHeight=''; return; }
    const vw=innerWidth, vh=innerHeight, gap=6, m=10;
    const w=Math.min(Math.max(r.width,200),vw-2*m);
    panel.style.width=w+'px'; list.style.maxHeight='';
    panel.style.maxHeight='';
    const chrome=Math.max(0,panel.scrollHeight-list.scrollHeight);
    const natural=Math.min(panel.scrollHeight,360);
    const below=vh-r.bottom-gap-m, above=r.top-gap-m;
    const up=below<Math.min(natural,220)&&above>below;
    const h=Math.min(natural,up?above:below);
    panel.style.maxHeight=h+'px'; list.style.maxHeight=Math.max(60,h-chrome)+'px';
    const rtl=getComputedStyle(api.btn).direction==='rtl';
    let left=rtl?r.right-w:r.left; left=Math.max(m,Math.min(left,vw-w-m));
    panel.style.left=left+'px'; panel.style.right='auto';
    panel.classList.toggle('up',up);
    if(up){ panel.style.top='auto'; panel.style.bottom=(vh-r.top+gap)+'px'; } else { panel.style.bottom='auto'; panel.style.top=(r.bottom+gap)+'px'; }
  }

  function setAct(i,scroll){
    if(!cur||!cur.items.length) return;
    cur.act=i;
    cur.list.querySelectorAll('.cs-opt').forEach((li,k)=>li.classList.toggle('act',k===i));
    const li=cur.list.querySelector('[data-i="'+i+'"]');
    cur.api.btn.setAttribute('aria-activedescendant',li.id);
    if(scroll&&li.scrollIntoView) li.scrollIntoView({block:'nearest'});
  }
  const step=(i,d)=>{ const n=cur.items.length; for(let k=1;k<=n;k++){ const j=(i+d*k+n*k)%n;
    const li=cur.list.querySelector('[data-i="'+j+'"]');
    if(!cur.items[j].disabled&&li&&!li.hidden) return j; } return i; };

  function pick(i){
    if(!cur) return; const o=cur.items[i]; if(!o||o.disabled) return;
    const {sel,btn}=cur.api, changed=sel.value!==o.value;
    close(); sel.value=o.value;
    if(changed){ sel.dispatchEvent(new Event('input',{bubbles:true})); sel.dispatchEvent(new Event('change',{bubbles:true})); }
    btn.focus({preventScroll:true});
  }

  function close(quick){
    if(!cur) return; const {panel,api}=cur; cur=null;
    api.btn.setAttribute('aria-expanded','false'); api.btn.removeAttribute('aria-activedescendant'); api.btn.removeAttribute('aria-controls');
    const sc=scrim; scrim=null;
    if(quick){ panel.remove(); sc&&sc.remove(); return; }
    panel.classList.remove('on'); sc&&sc.classList.remove('on');
    setTimeout(()=>{ panel.remove(); sc&&sc.remove(); },220);
  }

  function onKey(e,api){
    const k=e.key;
    if(!cur){
      if(k==='ArrowDown'||k==='ArrowUp'||k==='Enter'||k===' '){ e.preventDefault(); open(api); }
      else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); open(api); typeAhead(k); }
      return;
    }
    if(k==='Escape'){ e.preventDefault(); e.stopPropagation(); close(); }
    else if(k==='Tab'){ close(); }
    else if(k==='ArrowDown'){ e.preventDefault(); setAct(step(cur.act,1),true); }
    else if(k==='ArrowUp'){ e.preventDefault(); setAct(step(cur.act,-1),true); }
    else if(k==='Home'){ e.preventDefault(); setAct(step(-1,1),true); }
    else if(k==='End'){ e.preventDefault(); setAct(step(0,-1),true); }
    else if(k==='Enter'||k===' '){ e.preventDefault(); pick(cur.act); }
    else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); typeAhead(k); }
  }
  function typeAhead(ch){
    clearTimeout(cur.bt); cur.buf+=ch.toLowerCase(); cur.bt=setTimeout(()=>{ if(cur) cur.buf=''; },700);
    const from=cur.buf.length>1?cur.act:cur.act+1, n=cur.items.length;
    for(let k=0;k<n;k++){ const j=(from+k)%n; if(cur.items[j].text.trim().toLowerCase().startsWith(cur.buf)&&!cur.items[j].disabled){ setAct(j,true); return; } }
  }

  document.addEventListener('pointerdown',e=>{ if(cur&&!cur.panel.contains(e.target)&&!cur.api.btn.contains(e.target)) close(); },true);
  addEventListener('resize',()=>{ cur?place():0; });
  addEventListener('scroll',e=>{ if(cur&&!cur.panel.contains(e.target)&&!matchMedia('(max-width:639px)').matches) close(); },true);
  document.addEventListener('reset',e=>{ setTimeout(()=>e.target.querySelectorAll&&e.target.querySelectorAll('select').forEach(s=>s._cs&&s._cs.sync()),0); });

  /* ---- applique à tous les <select>, présents et futurs ---- */
  function scan(root){ (root.matches&&root.matches('select')?[root]:[]).concat(Array.from(root.querySelectorAll?root.querySelectorAll('select'):[])).forEach(enhance); }
  scan(document);
  new MutationObserver(ms=>{
    for(const m of ms){
      if(m.type==='childList'){
        m.addedNodes.forEach(n=>{ if(n.nodeType===1) scan(n); });
        const t=m.target.tagName==='SELECT'?m.target:(m.target.parentNode&&m.target.parentNode.tagName==='SELECT'?m.target.parentNode:null);
        if(t&&t._cs) t._cs.sync();
      } else if(m.target._cs) m.target._cs.sync();
    }
    if(cur&&!cur.api.sel.isConnected) close(true);
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','aria-invalid','aria-label','aria-describedby']});
})();
/* PWA : enregistre le service worker (mise en cache hors ligne). */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
  });
}
