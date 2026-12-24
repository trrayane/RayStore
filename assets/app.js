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
/* Rang de catégorie : livres d'abord, puis chaque type de goodies regroupé. */
const grp=it=>TYPES.indexOf(it.s.type);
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
let HOMESEC = { manga:true, manhwa:true, novel:true, goods:true };
/* Catégories du hero : [{fr, ar, type, img, on}], gérées dans Admin > Paramètres. */
let HEROCATS = [];
let CATIMG = {}; /* image choisie par l'admin pour chaque tuile « Acheter par catégorie » */
let SOON = [];
let HERO = [];

const DEF = { series:JSON.parse(JSON.stringify(SEED_SERIES)), soon:JSON.parse(JSON.stringify(SEED_SOON)), store:Object.assign({},STORE), ship:Object.assign({},SHIP), hero:SEED_HERO.slice(), homesec:Object.assign({},HOMESEC) };
let ITEMS = [], PMIN = 0, PMAX = 1000, SUM_ORD = 0, MORE_CACHE = {};

/* ================= Traductions ================= */
const I18N = {
fr:{
  cur:'DA', title:'raystore | Manga, figurines et goodies en Algérie',
  loading:'Chargement du catalogue…', cat_off:'Catalogue momentanément indisponible', cat_off_p:'Vérifie ta connexion internet puis réessaie.', retry:'Réessayer',
  nav_catalogue:'Catalogue', nav_manga:'Manga', nav_manhwa:'Manhwa', nav_novel:'Novels', a_menu:'Navigation',
  a_search:'Rechercher', a_fav:'Favoris', a_cart:'Panier', a_lang:'العربية', lang_btn:'AR', a_wa:'Nous écrire sur WhatsApp', a_theme:'Changer de thème', f_admin:'Administration', m_ref:'Réf.',
  b_new:'Nouveau', cond:'État', cond_new:'Neuf', cond_used:'Occasion', b_left:'Plus que {n}', cat_h:'Acheter par catégorie', cat_sub2:'Mangas, figurines et goodies officiels, rangés pour toi', best_h:'Meilleures ventes', see_all:'Voir tout', all_h:'Tous les produits', all_sub:'Chaque article est officiel, en quantité limitée', h_q:'Rechercher un manga, une figurine…', h_min:'Prix min', h_max:'Prix max', n_prod:'{n} produits', n_prod1:'{n} produit', hero_cta3:'Découvrir nos produits', tr1t:'Emballage soigné', tr1d:'On protège chaque commande', tr2t:'Produits officiels', tr2d:'Volumes et goodies authentiques', tr3t:'69 wilayas', tr3d:'À domicile ou en point relais', tr4t:'Support sympa', tr4d:'On te répond sur WhatsApp', foot_cod:'Paiement à la livraison • Livraison dans les 69 wilayas', f_follow:'Suis-nous', back_shop:'Retour à la boutique', ship_fast:'livraison rapide dans les 69 wilayas', save:'Économise', p_cod:'Paiement à la livraison', p_add_later:'Ajouter au panier', p_fav_add:'Ajouter aux favoris', p_det:'Détails du produit', scroll_d:'Défiler',
  hero_sub:'Mangas, manhwas, novels et goodies officiels. Paiement à la livraison et envoi dans les 69 wilayas.', st_pill:'raystore en chiffres', st_h:'Des chiffres qui parlent', st_items:'Volumes et goodies', st_series:'Séries disponibles', st_wil:'Wilayas livrées', mos_h:'Explore par catégorie', mos_sub:'Choisis ton rayon, on s\u2019occupe du reste.', buy_now:'Commander', f_contact_h:'Contact', f_wa_d:'Réponse rapide', f_ig_d:'Suis nos arrivages',
  h1_a:'Ta prochaine', h1_hl:'obsession', h1_b:'est ici.', h1_sr:'raystore : mangas, figurines et goodies en Algérie', hero_kick:'Mangas · Figurines · Goodies', feat_h:'À la une', tape:'For the otaku|New drop|Anime goods|Livraison 69 wilayas', hero_cta:'Explorer la collection',
  mq:'Volumes officiels|Livraison dans les 69 wilayas|Paiement à la livraison|Confirmation sur WhatsApp',
  sec_popular:'Séries populaires', sec_soon:'Prochaines sorties', sec_manga:'Nouveaux mangas', sec_manhwa:'Nouveaux manhwas', sec_novel:'Nouveaux novels', sec_goods:'Nouveaux goodies',
  all_popular:'Voir toutes les séries', all_manga:'Voir tous les mangas', all_manhwa:'Voir tous les manhwas', all_novel:'Voir tous les novels', all_goods:'Voir tous les goodies',
  tag_popular:'Séries', tag_manga:'Manga', tag_manhwa:'Manhwa', tag_novel:'Novels', tag_goods:'Goodies',
  all_note:'Parcours notre sélection complète de volumes officiels.', all_note_g:'Parcours notre sélection complète de goodies officiels.', soon:'Bientôt', promo:'Promo', vol:'Tome', book:'Livre',
  foot_tag:'Le manga, livré chez toi dans les 69 wilayas d\u2019Algérie.', f_shop:'Boutique', f_all:'Tous les volumes', f_help:'Aide & infos', f_ship:'Livraison & paiement', f_contact:'Nous contacter', f_join:'Rejoins la communauté', f_copy:'Tous droits réservés.',
  cat_pill:'Volumes officiels', cat_pill_g:'Goodies officiels', cat_title:'Catalogue', cat_sub:'Trouve tes volumes officiels importés', cat_sub_g:'Trouve tes goodies préférés, importés et livrés chez toi', found:'trouvés',
  sort_new:'Plus récents', sort_lo:'Prix croissant', sort_hi:'Prix décroissant', sort_az:'A → Z', sort_aria:'Trier',
  filters:'Filtres', f_cat:'Catégorie', f_in:'En stock', f_show:'Voir les {n} produits', f_show1:'Voir 1 produit', f_show0:'Aucun produit', refine:'Affiner la sélection', reset:'Réinitialiser', genre:'Genre', all:'Tout', all_genres:'Tous les genres', language:'Langue', type:'Type', series:'Série', all_series:'Toutes les séries',
  price:'Prix', up_to:'Jusqu\u2019à', cq_ph:'Rechercher dans les résultats…',   load_more:'Afficher plus', no_res:'Aucun volume ne correspond à ces filtres.', f_apply:'Voir les produits',
  lang_en:'Anglais', lang_fr:'Français', lang_ar:'Arabe',
  g_shonen:'Shonen', g_seinen:'Seinen', g_shojo:'Shojo', g_josei:'Josei', g_isekai:'Isekai', g_action:'Action', g_fantasy:'Fantasy', g_romance:'Romance', g_drama:'Drame', g_horror:'Horreur', g_mystery:'Mystère & Thriller', g_scifi:'Sci-Fi', g_comedy:'Comédie', g_sport:'Sport',
  ty_manga:'Manga', ty_manhwa:'Manhwa', ty_novel:'Novels',
  ty_goods:'Goodies', ty_figurine:'Figurines', ty_poster:'Posters', ty_apparel:'Vêtements', ty_accessory:'Accessoires', ty_cards:'Cartes', ty_deco:'Déco', ty_plush:'Peluches', ty_mug:'Mugs', ty_sticker:'Stickers', ty_jewelry:'Bijoux', ty_stationery:'Papeterie', ty_bag:'Sacs', ty_phonecase:'Coques', nav_goods:'Goodies', sec_goods:'Nouveaux goodies', all_goods:'Voir tous les goodies', tag_goods:'Goodies', sec_cats:'Explorer par catégorie', n_items:'articles', n_item:'article',
  cart_title:'Mon panier', summary:'Résumé', est_ship:'Estimer la livraison (wilaya)', est_rates:'Tarifs de livraison estimés :', ship_home:'Livraison à domicile', ship_desk:'Point relais (stopdesk)',
  prod_total:'Total produits', place_order:'Passer la commande', ship_note:'* Les frais et le mode de livraison sont confirmés à l\u2019étape suivante.', unit_price:'Prix unitaire', remove:'Retirer', qty_less:'Diminuer la quantité', qty_more:'Augmenter la quantité',
  cart_empty:'Ton panier est vide', cart_empty_d:'Ajoute quelques volumes pour commencer.', browse_cat:'Voir le catalogue',
  cp_label:'Code promo', cp_apply:'Appliquer', cp_remove:'Retirer', cp_disc:'Réduction', cp_ok:'Code promo appliqué', cp_bad:'Code promo invalide', sh_look:'Le prix pour ta wilaya',
  co_title:'Commande', co_back:'Retour au panier', co_fin:'Finaliser la commande', co_info:'Informations de livraison', co_order:'Votre commande', co_sub:'Sous-total', co_notes:'Notes (facultatif)', co_remember:'Se souvenir de mes informations pour la prochaine fois', co_captcha:'Vérifie le captcha pour continuer.', co_net:'Connexion interrompue : commande non confirmée. Appuie encore sur « Confirmer la commande », elle ne sera pas envoyée en double.', f_name:'Nom complet', f_phone:'Téléphone', f_wilaya:'Wilaya', f_com:'Commune', f_addr:'Adresse complète', f_notes_ph:'Ex : Appeler avant de livrer…', ship_method:'Type de livraison', ship_cost:'Livraison', total:'Total', confirm:'Confirmer la commande',
  err_name:'Entre ton nom complet.', err_phone:'Numéro invalide : 10 chiffres, il commence par 05, 06 ou 07.', err_wilaya:'Choisis ta wilaya.', err_com:'Indique ta commune.', err_addr:'Indique ton adresse complète.',
  ok_t:'Commande passée !', ok_d:'Merci ! Ta commande a bien été enregistrée. On t\u2019appelle très vite pour confirmer la livraison.', ok_btn:'OK', ok_home:'Retour à la boutique', choose_wilaya:'Choisis ta wilaya', choose_com:'Choisis ta commune',
  oos:'Épuisé', oos_msg:'Stock épuisé — commande impossible', stock_msg:'Stock disponible : {n}', stock_lbl:'Disponibilité', in_stock:'En stock ({n})',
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
  cur:'دج', title:'raystore | مانجا ومقتنيات',
  loading:'جارٍ تحميل الكتالوج…', cat_off:'الكتالوج غير متاح مؤقتًا', cat_off_p:'تحقق من اتصالك بالإنترنت ثم أعد المحاولة.', retry:'إعادة المحاولة',
  nav_catalogue:'الكتالوج', nav_manga:'مانجا', nav_manhwa:'مانهوا', nav_novel:'روايات', a_menu:'التنقل',
  a_search:'بحث', a_fav:'المفضلة', a_cart:'السلة', a_lang:'Français', lang_btn:'FR', a_wa:'راسلنا على واتساب', a_theme:'تغيير المظهر', f_admin:'الإدارة', m_ref:'المرجع',
  b_new:'جديد', cond:'الحالة', cond_new:'جديد', cond_used:'مستعمل', b_left:'بقي {n} فقط', cat_h:'تسوّق حسب الفئة', cat_sub2:'مانجا ومجسمات ومقتنيات أصلية مرتبة لك', best_h:'الأكثر مبيعًا', see_all:'عرض الكل', all_h:'كل المنتجات', all_sub:'كل منتج أصلي وبكميات محدودة', h_q:'ابحث عن مانجا أو مجسم…', h_min:'أدنى سعر', h_max:'أعلى سعر', n_prod:'{n} منتج', n_prod1:'{n} منتج', hero_cta3:'اكتشف منتجاتنا', tr1t:'تغليف آمن', tr1d:'نهتم بكل طلب', tr2t:'منتجات أصلية', tr2d:'مجلدات ومقتنيات أصلية', tr3t:'69 ولاية', tr3d:'للمنزل أو نقطة الاستلام', tr4t:'دعم لطيف', tr4d:'نرد عليك عبر واتساب', foot_cod:'الدفع عند الاستلام • توصيل إلى 69 ولاية', f_follow:'تابعونا', back_shop:'العودة إلى المتجر', ship_fast:'شحن سريع إلى 69 ولاية', save:'وفّر', p_cod:'الدفع عند الاستلام', p_add_later:'أضف إلى السلة', p_fav_add:'إضافة إلى المفضلة', p_det:'تفاصيل المنتج', scroll_d:'مرّر للأسفل',
  hero_sub:'مانجا ومانهوا وروايات ومقتنيات أصلية. الدفع عند الاستلام والتوصيل إلى 69 ولاية.', st_pill:'raystore بالأرقام', st_h:'أرقام تتحدث', st_items:'مجلدات ومقتنيات', st_series:'سلاسل متوفرة', st_wil:'ولاية نوصل إليها', mos_h:'تصفّح حسب الفئة', mos_sub:'اختر قسمك ونحن نتكفل بالباقي.', buy_now:'اطلب الآن', f_contact_h:'تواصل', f_wa_d:'رد سريع', f_ig_d:'تابع الوصولات الجديدة',
  h1_a:'', h1_hl:'هوسك القادم', h1_b:'موجود هنا.', h1_sr:'هوسك القادم موجود هنا', hero_kick:'مانجا · مجسمات · مقتنيات', feat_h:'مختارات', tape:'For the otaku|New drop|Anime goods|توصيل إلى 69 ولاية', hero_cta:'استكشف المجموعة',
  mq:'مجلدات أصلية|توصيل إلى 69 ولاية|الدفع عند الاستلام|التأكيد عبر واتساب',
  sec_popular:'سلاسل رائجة', sec_soon:'قريبًا', sec_manga:'مانجا جديدة', sec_manhwa:'مانهوا جديدة', sec_novel:'روايات جديدة', sec_goods:'مقتنيات جديدة',
  all_popular:'كل السلاسل', all_manga:'كل المانجا', all_manhwa:'كل المانهوا', all_novel:'كل الروايات', all_goods:'كل المقتنيات',
  tag_popular:'سلاسل', tag_manga:'مانجا', tag_manhwa:'مانهوا', tag_novel:'روايات', tag_goods:'مقتنيات',
  all_note:'تصفّح مجموعتنا الكاملة من المجلدات الأصلية.', all_note_g:'تصفّح مجموعتنا الكاملة من المقتنيات الأصلية.', soon:'قريبًا', promo:'عرض', vol:'المجلد', book:'الكتاب',
  foot_tag:'المانجا تصلك إلى بيتك في ولايات الجزائر الـ 69.', f_shop:'المتجر', f_all:'كل المجلدات', f_help:'مساعدة ومعلومات', f_ship:'التوصيل والدفع', f_contact:'اتصل بنا', f_join:'انضم إلى المجتمع', f_copy:'جميع الحقوق محفوظة.',
  cat_pill:'مجلدات أصلية', cat_pill_g:'مقتنيات أصلية', cat_title:'الكتالوج', cat_sub:'اعثر على مجلداتك الأصلية المستوردة', cat_sub_g:'اعثر على مقتنياتك المفضلة المستوردة', found:'نتيجة',
  sort_new:'الأحدث', sort_lo:'السعر: الأقل أولًا', sort_hi:'السعر: الأعلى أولًا', sort_az:'A → Z', sort_aria:'ترتيب',
  filters:'التصفية', f_cat:'الفئة', f_in:'متوفر', f_show:'عرض المنتجات ({n})', f_show1:'عرض منتج واحد', f_show0:'لا توجد منتجات', refine:'حسّن اختيارك', reset:'إعادة ضبط', genre:'التصنيف', all:'الكل', all_genres:'كل التصنيفات', language:'اللغة', type:'الفئة', series:'السلسلة', all_series:'كل السلاسل',
  price:'السعر', up_to:'حتى', cq_ph:'ابحث في النتائج…', load_more:'عرض المزيد', no_res:'لا يوجد مجلد يطابق هذه المعايير.', f_apply:'عرض المنتجات',
  lang_en:'الإنجليزية', lang_fr:'الفرنسية', lang_ar:'العربية',
  g_shonen:'شونن', g_seinen:'سينن', g_shojo:'شوجو', g_josei:'جوسي', g_isekai:'إيسيكاي', g_action:'أكشن', g_fantasy:'فانتازيا', g_romance:'رومانسي', g_drama:'دراما', g_horror:'رعب', g_mystery:'غموض وإثارة', g_scifi:'خيال علمي', g_comedy:'كوميديا', g_sport:'رياضة',
  ty_manga:'مانجا', ty_manhwa:'مانهوا', ty_novel:'روايات',
  ty_goods:'مقتنيات', ty_figurine:'مجسمات', ty_poster:'بوسترات', ty_apparel:'ملابس', ty_accessory:'إكسسوارات', ty_cards:'بطاقات', ty_deco:'ديكور', ty_plush:'دمى قطنية', ty_mug:'أكواب', ty_sticker:'ملصقات', ty_jewelry:'مجوهرات', ty_stationery:'قرطاسية', ty_bag:'حقائب', ty_phonecase:'أغلفة هاتف', nav_goods:'مقتنيات', sec_goods:'مقتنيات جديدة', all_goods:'كل المقتنيات', tag_goods:'مقتنيات', sec_cats:'تصفّح حسب الفئة', n_items:'منتج',
  cart_title:'سلتي', summary:'الملخص', est_ship:'تقدير التوصيل (الولاية)', est_rates:'تكلفة التوصيل التقديرية:', ship_home:'توصيل إلى المنزل', ship_desk:'مكتب التوصيل (ستوب ديسك)',
  prod_total:'مجموع المنتجات', place_order:'إتمام الطلب', ship_note:'* تكلفة التوصيل وطريقته تُؤكَّدان في الخطوة التالية.', unit_price:'سعر الوحدة', remove:'حذف', qty_less:'إنقاص الكمية', qty_more:'زيادة الكمية',
  cart_empty:'سلتك فارغة', cart_empty_d:'أضف بعض المجلدات لتبدأ.', browse_cat:'تصفّح الكتالوج',
  cp_label:'رمز التخفيض', cp_apply:'تطبيق', cp_remove:'إزالة', cp_disc:'التخفيض', cp_ok:'تم تطبيق رمز التخفيض', cp_bad:'رمز التخفيض غير صالح', sh_look:'سعر التوصيل إلى ولايتك',
  co_title:'إتمام الطلب', co_back:'العودة إلى السلة', co_fin:'إتمام الطلب', co_info:'معلومات التوصيل', co_order:'طلبك', co_sub:'المجموع الفرعي', co_notes:'ملاحظات (اختياري)', co_remember:'تذكّر بمعلوماتي على هذا الجهاز', co_captcha:'أكّد أنك لست روبوتاً للمتابعة.', co_net:'انقطع الاتصال ولم يتم تأكيد الطلب. أعد إرسال الطلب، ولن يُسجَّل مرتين.', f_name:'الاسم الكامل', f_phone:'الهاتف', f_wilaya:'الولاية', f_com:'البلدية', f_addr:'العنوان الكامل', f_notes_ph:'مثال: اتصل بي قبل التسليم…', ship_method:'طريقة التوصيل', ship_cost:'التوصيل', total:'المجموع', confirm:'تأكيد الطلب',
  err_name:'أدخل اسمك الكامل.', err_phone:'رقم غير صحيح: 10 أرقام تبدأ بـ 05 أو 06 أو 07.', err_wilaya:'اختر ولايتك.', err_com:'أدخل بلديتك.', err_addr:'أدخل عنوانك الكامل.',
  ok_t:'تم تأكيد الطلب', ok_d:'شكراً! تم تسجيل طلبك بنجاح. سنتصل بك قريباً لتأكيد التوصيل.', ok_btn:'حسناً', ok_home:'العودة إلى المتجر', choose_wilaya:'اختر ولايتك', choose_com:'اختر بلديتك',
  oos:'نفذ المخزون', oos_msg:'الكمية نفدت — لا يمكن الطلب', stock_msg:'المخزون المتوفر : {n}', stock_lbl:'التوفر', in_stock:'متوفر ({n})',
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
const form={name:'',phone:'',addr:'',com:'',notes:''};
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
      /* Session expirée ou mot de passe changé ailleurs : on redemande la connexion. */
      if(r.status===401&&opt.auth&&admOK){ admOK=false; ordSynced=false; try{ sessionStorage.removeItem('rs_admin'); sessionStorage.removeItem('rs_session'); }catch(x){} render(); toast('Session expirée, reconnecte-toi'); }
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
    a:s.a,b:s.b,label:s.label||'',feat:!!s.feat,used:!!s.used,img:s.img||'',art:s.art||'',author:s.author||'',desc:s.desc||''};
}
/* Le stock n'est envoyé que si l'admin l'a changé : sinon une vente faite entre-temps serait écrasée. */
function pushSeries(s,withStock){ const b=srvSeries(s); if(!withStock) delete b.stock; return apiReq('/api/products/'+encodeURIComponent(s.k),{method:'PUT',auth:true,body:b,timeout:20000}); }
function pushNewSeries(s){ return apiReq('/api/products',{method:'POST',auth:true,body:srvSeries(s),timeout:20000}); }
function pushDelSeries(k){ return apiReq('/api/products/'+encodeURIComponent(k),{method:'DELETE',auth:true}); }
function pushAllProducts(){ return apiReq('/api/products/replace',{method:'PUT',auth:true,body:{series:SERIES.map(srvSeries)},timeout:60000}); }
function pushSoon(){ return apiReq('/api/soon/replace',{method:'PUT',auth:true,body:{soon:SOON.map(x=>({name:x.name,a:x.a,b:x.b,style:x.style,img:x.img||'',active:x.active!==false}))},timeout:20000}); }
function pushHero(){ return apiReq('/api/hero',{method:'PUT',auth:true,body:{items:HERO},timeout:20000}); }
function pushSettings(patch){ return apiReq('/api/settings',{method:'PUT',auth:true,body:patch,timeout:20000}); }
function pushStoreAll(){
  return Promise.all([
    pushAllProducts(), pushSoon(), pushHero(),
    pushSettings({store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk},homesec:HOMESEC,herocats:HEROCATS,catimg:CATIMG})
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
let BOOTED=false, BOOT_FAILED=false, _lastPr='';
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
      if(st.ship){ if(st.ship.home!=null) SHIP.home=Number(st.ship.home)||0; if(st.ship.stopdesk!=null) SHIP.stopdesk=Number(st.ship.stopdesk)||0; if(st.ship.fees&&typeof st.ship.fees==='object') SHIP_FEES=st.ship.fees; }
      if(st.homesec) Object.keys(HOMESEC).forEach(k=>{ if(st.homesec[k]!=null) HOMESEC[k]=!!st.homesec[k]; });
      if(st.turnstile&&st.turnstile.site_key) TS_SITE=String(st.turnstile.site_key);
      if(Array.isArray(st.herocats)) HEROCATS=st.herocats;
      if(st.catimg&&typeof st.catimg==='object') CATIMG=st.catimg;
    }
    if(Array.isArray(pr)){
      /* Comparer la réponse brute à la précédente (SERIES est normalisé, il différait toujours). */
      const next=JSON.stringify(pr);
      if(next!==_lastPr){
        _lastPr=next;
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
  /* Un goodie n'a pas de tomes : une seule fiche, toujours affichée. */
  s.vols=isGood(s.type)?[1]:(Array.isArray(s.vols)?s.vols:[]).map(Number).filter(n=>n>0);
  s.price=Math.max(0,+s.price||0); s.old=+s.old>s.price?+s.old:0;
  s.style=TYPES.includes(s.style)?s.style:s.type; s.a=hex(s.a); s.b=hex(s.b); s.label=s.label==='book'?'book':'';
  s.feat=!!s.feat; s.used=!!s.used; s.img=s.img||''; s.art=s.art||''; s.author=s.author||''; s.short=s.short||'';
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
    if(Array.isArray(d.herocats)) HEROCATS=d.herocats;
    if(d.catimg&&typeof d.catimg==='object') CATIMG=d.catimg;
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
const itemTitle=it=>(isGood(it.s.type)?serLabel(it.s):(it.s.name&&/tome/i.test(it.s.name)?it.s.name:serLabel(it.s)+' \u2014 '+t(it.s.label||'vol')+' '+it.vol))+(it.s.used?' ('+t('cond_used')+')':'');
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
/* Tarifs réels du transporteur { [wilaya]: [domicile, bureau] }, envoyés par le serveur. */
let SHIP_FEES=null;
const shipFor=(m,w)=>{ w=Number(w===undefined?wilaya:w)||16; const r=SHIP_FEES&&SHIP_FEES[NEW_OF_WILAYAS[w]||w]; if(r){ const v=m==='stopdesk'?r[1]:r[0]; if(v>0) return v; if(r[0]>0) return r[0]; } return SHIP[m]+ZONE_ADD[m][shipZone(w)]; };
const shipCost=()=>shipFor(shipM);
/* Code promo validé par le serveur ; la remise porte sur les articles, pas sur la livraison. */
let coupon=null;
const cpDisc=()=>{ if(!coupon) return 0; const s=cartSum(); if(coupon.min&&s<coupon.min) return 0; return Math.min(s,coupon.type==='amt'?coupon.value:Math.round(s*coupon.value/100)); };
const ckTotal=()=>cartSum()-cpDisc()+shipCost();
const fromP=v=>(lang==='ar'?'\u0627\u0628\u062a\u062f\u0627\u0621\u064b \u0645\u0646 ':'\u00c0 partir de ')+fmt(v);
function refreshShip(){ $$('[data-sh]').forEach(b=>{ b.textContent=fmt(shipFor(b.dataset.sh)); }); const a=$('#ckShip'); if(a) a.textContent=fmt(shipCost()); const tt=$('#ckTot'); if(tt) tt.textContent=fmt(ckTotal()); }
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
const hexC=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#5b3b7a';
function cover(o){
  const ca=hexC(o.a), cb=hexC(o.b);
  if(o.img) return '<div class="cv cv-img"><img src="'+esc(cImg(o.img,o.w||600))+'" alt=""'+(o.pri?' fetchpriority="high" decoding="async"':' loading="lazy" decoding="async"')+'></div>';
  if(isGood(o.style)){ const L2=Math.max(...String(o.title).split(/\s+/).map(w=>w.length)), f2=Math.max(9,Math.min(12,60/(0.5*L2))).toFixed(1); return '<div class="cv cv-good" style="--a:'+ca+';--b:'+cb+';--fs:'+f2+'cqw" aria-hidden="true"><span class="cv-i">'+(GI[o.style]||'')+'</span><span class="cv-t">'+esc(coverTitle(o))+'</span></div>'; }
  const L=Math.max(...String(o.title).split(/\s+/).map(w=>w.length));
  const fs=Math.max(9,Math.min(26,86/(0.44*L))).toFixed(1);
  const st=BOOKS.includes(o.style)?o.style:'manga';
  return '<div class="cv cv-'+st+'" style="--a:'+ca+';--b:'+cb+';--fs:'+fs+'cqw" aria-hidden="true"><span class="cv-t">'+esc(coverTitle(o))+'</span>'+(o.vol!=null?'<span class="cv-v">'+esc(o.vol)+'</span>':'')+(o.author?'<span class="cv-x">'+esc(o.author)+'</span>':'')+'</div>';
}
const itemCover=(it,pri,w)=>cover({title:it.s.short||it.s.name,explicit:!!it.s.short,vol:isGood(it.s.type)?null:it.vol,style:it.s.style,a:it.s.a,b:it.s.b,author:it.s.author,img:it.s.img,pri:pri,w:w});
const serCover=(k,v)=>itemCover(byId(k+'-'+v));

/* ================= Cartes ================= */
/* Les 8 produits les plus récents portent le badge « Nouveau » (recalculé quand le catalogue change). */
let NEW_C=null;
function isNew(it){
  if(!NEW_C||NEW_C.n!==ITEMS.length) NEW_C={n:ITEMS.length,s:new Set(ITEMS.slice().sort((a,b)=>b.order-a.order).slice(0,8).map(x=>x.id))};
  return NEW_C.s.has(it.id);
}
const SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0z"/></svg>';
function badges(it){
  const st=Math.max(0,+it.s.stock||0), pct=it.old?Math.round((1-it.price/it.old)*100):0;
  const top=(pct>0?'<span class="bdg k">-'+pct+'%</span>':'')+(it.s.used?'<span class="bdg k">'+t('cond_used')+'</span>':isNew(it)?'<span class="bdg">'+SPARK+t('b_new')+'</span>':'');
  const low=st<=0?'<span class="bdg k lo">'+t('oos')+'</span>':(st<=3?'<span class="bdg lo">'+t('b_left',{n:st})+'</span>':'');
  return (top?'<span class="bdgs">'+top+'</span>':'')+low;
}
function card(it){
  return '<article class="card"><a class="c-img" href="/p/'+it.id+'" tabindex="-1" aria-hidden="true">'+itemCover(it,0,400)+badges(it)+'</a>'
   +'<div class="c-body"><p class="c-ser">'+esc(t('ty_'+it.s.type))+'</p><h3 class="c-t"><a href="/p/'+it.id+'">'+esc(dispTitle(it))+'</a></h3>'
   +'<p class="c-pr">'+(it.old?'<s>'+fmt(it.old)+'</s>':'')+'<b>'+fmt(it.price)+'</b></p></div></article>';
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
  const tile=(ty,g)=>'<a class="catt'+(g?' g':'')+'" href="/catalogue?type='+ty+'"><span class="ci">'+(GI[ty]||IC.book)+'</span><b>'+esc(t('ty_'+ty))+'</b><small>'+n(ty)+' '+t('n_items')+'</small></a>';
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
  const card='<span class="sk"></span>';
  const status='<p class="sr" role="status" aria-live="polite">'+esc(t('loading'))+'</p>';
  if(route.path==='/catalogue'){
    return '<section class="page pad w-xl"><div class="cat-head"><div><h1>'+esc(t('cat_title'))+'</h1></div></div>'
      +'<div class="sk-row" aria-hidden="true">'+card+card+card+card+card+card+card+card+'</div>'+status+'</section>';
  }
  return heroHtml()
    +'<section class="sec"><div class="sec-in pad w-lg"><div class="sk-row" aria-hidden="true">'+card+card+card+card+'</div></div></section>'
    +status;
}
function emptyState(){
  return '<section class="sec"><div class="sec-in pad w-lg"><div class="empty">'
    +'<h2 class="sec-h">'+esc(t('cat_off'))+'</h2><p>'+esc(t('cat_off_p'))+'</p>'
    +'<button class="btn soft" type="button" data-retry>'+esc(t('retry'))+'</button></div></div></section>';
}
/* Hero : une planche de manga. Les cases montrent tes produits, la mascotte sort
   de la page avec une bulle, lignes de vitesse en fond, bas de bannière en vague. */
function heroHtml(){
  const a=t('h1_a');
  return '<section class="hero"><div class="hero-in pad w-xl">'
    +'<div class="hero-txt"><span class="spkc" aria-hidden="true"><i class="k1">'+SPARK+'</i><i class="k2">'+SPARK+'</i><i class="k3">'+SPARK+'</i><i class="k4"></i></span>'+'<h1 class="hero-h1"><span class="sr">'+esc(t('h1_sr'))+'</span><span aria-hidden="true">'+(a?esc(a)+'<br>':'')+'<span class="flip">'+esc(t('h1_hl'))+'</span><br>'+esc(t('h1_b'))+'</span></h1>'
    +'<button class="btn inv" type="button" data-hft="all">'+t('hero_cta3')+IC.arrow+'</button>'+heroCats()+'</div>'
    +'<div class="stage" aria-hidden="true">'
    +'<img class="stk stk-cat" src="/p/stk-3.webp" alt="" width="380" height="272" decoding="async">'
    +'<img class="stk stk-duo" src="/p/stk-duo.webp" alt="" width="420" height="384" decoding="async">'
    +'<img class="stk hm" src="/p/mascot-sticker.webp" alt="" width="560" height="672" fetchpriority="high">'
    +'<img class="stk stk-nah" src="/p/'+(lang==='ar'?'stk-nah-ar.webp" width="360" height="513"':'stk-nah.webp" width="360" height="505"')+' alt="" decoding="async"></div>'
    +'</div><button class="scue" type="button" data-scue>'+t('scroll_d')+'<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button></section>';
}
function heroCats(){
  const l=HEROCATS.filter(c=>c&&c.on&&c.fr).slice(0,6); if(!l.length) return '';
  return '<nav class="hcats" aria-label="'+t('cat_h')+'">'+l.map(c=>'<a class="hcat" href="/catalogue'+(c.type?'?type='+encodeURIComponent(c.type):'')+'">'
    +'<span class="hc-i">'+(c.img?'<img src="'+esc(cImg(c.img,120))+'" alt="" loading="lazy" decoding="async">':'')+'</span>'
    +'<span>'+esc(lang==='ar'&&c.ar?c.ar:c.fr)+'</span></a>').join('')+'</nav>';
}
const presentTypes=()=>TYPES.map(ty=>{ const l=ITEMS.filter(i=>i.s.type===ty), w=l.find(i=>i.s.img); return {ty:ty,n:l.length,img:CATIMG[ty]||(w?w.s.img:'')}; }).filter(x=>x.n);
/* Acheter par catégorie : tuiles avec photo ronde, nom et nombre d'articles.
   Un clic filtre « Tous les produits » plus bas, comme sur le site modèle. */
function catTiles(){
  const tys=presentTypes(); if(!tys.length) return '';
  return '<section class="sec"><div class="sec-in pad w-lg"><div class="sh-c"><h2 class="sec-h">'+t('cat_h')+SPARK+'</h2><p class="sec-sub">'+t('cat_sub2')+'</p></div><div class="ctiles">'
    +tys.map(x=>'<button class="ctile" type="button" data-hft="'+x.ty+'"><span class="ct-img'+(GOODS.includes(x.ty)&&x.ty!=='plush'?' ct-fit':'')+'">'+(x.img?'<img src="'+esc(cImg(x.img,240))+'" alt="" loading="lazy" decoding="async">':(GI[x.ty]||IC.book))+'</span><b>'+esc(t('ty_'+x.ty))+'</b><small>'+t(x.n===1?'n_prod1':'n_prod',{n:x.n})+'</small></button>').join('')
    +'</div></div></section>';
}
/* Tous les produits, directement sur l'accueil : pastilles de catégories, recherche, prix, tri. */
let HF={type:'all',q:'',min:'',max:'',sort:'new',page:1};
function homeAll(){
  const tys=presentTypes();
  const pill=(ty,label,n)=>'<button class="hpill" type="button" data-hft="'+ty+'" aria-pressed="'+(HF.type===ty)+'">'+esc(label)+' ('+n+')</button>';
  const sortOpts=['new','lo','hi','az'].map(s=>'<option value="'+s+'"'+(HF.sort===s?' selected':'')+'>'+t('sort_'+s)+'</option>').join('');
  return '<section class="sec" id="produits"><div class="sec-in pad w-lg"><div class="sh-c"><img class="sh-m" src="/p/mascot-sticker.webp" alt="" width="560" height="672" loading="lazy"><h2 class="sec-h">'+t('all_h')+SPARK+'</h2><p class="sec-sub">'+t('all_sub')+'</p></div>'
    +'<div class="hpills" role="group" aria-label="'+esc(t('type'))+'">'+pill('all',t('all'),ITEMS.length)+tys.map(x=>pill(x.ty,t('ty_'+x.ty),x.n)).join('')+'</div>'
    +'<div class="htools"><label class="hq">'+IC.search+'<input type="search" id="hq" value="'+esc(HF.q)+'" placeholder="'+t('h_q')+'" aria-label="'+t('h_q')+'" autocomplete="off"></label>'
    +'<input class="hnum" id="hmin" type="number" inputmode="numeric" min="0" step="100" value="'+esc(HF.min)+'" placeholder="'+t('h_min')+'" aria-label="'+t('h_min')+'"><span class="hdash">\u2013</span>'
    +'<input class="hnum" id="hmax" type="number" inputmode="numeric" min="0" step="100" value="'+esc(HF.max)+'" placeholder="'+t('h_max')+'" aria-label="'+t('h_max')+'">'
    +'<select class="sel" id="hsort" aria-label="'+t('sort_aria')+'">'+sortOpts+'</select></div>'
    +'<p class="hcount" id="hcount" aria-live="polite"></p><div class="grid" id="hgrid"></div><div class="more" id="hmoreW"><button class="btn soft" type="button" id="hmore">'+t('load_more')+'</button></div>'
    +'</div></section>';
}
function syncHome(){
  const g=$('#hgrid'); if(!g) return;
  const q=HF.q.trim(), mn=HF.min===''?0:+HF.min, mx=HF.max===''?Infinity:+HF.max, st=it=>+it.s.stock>0?1:0;
  const l=ITEMS.filter(it=>(HF.type==='all'||it.s.type===HF.type)&&it.price>=mn&&it.price<=mx&&(!q||qHit(itemHay(it),q)));
  if(HF.sort==='lo') l.sort((a,b)=>st(b)-st(a)||grp(a)-grp(b)||a.price-b.price);
  else if(HF.sort==='hi') l.sort((a,b)=>st(b)-st(a)||grp(a)-grp(b)||b.price-a.price);
  else if(HF.sort==='az') l.sort((a,b)=>st(b)-st(a)||grp(a)-grp(b)||itemTitle(a).localeCompare(itemTitle(b)));
  else l.sort((a,b)=>st(b)-st(a)||grp(a)-grp(b)||b.order-a.order);
  const shown=l.slice(0,HF.page*PAGE);
  g.innerHTML=shown.length?shown.map(card).join(''):'<div class="empty" style="grid-column:1/-1"><h2>'+t('no_res')+'</h2></div>';
  $('#hcount').textContent=t('n_prod',{n:l.length});
  $('#hmoreW').hidden=shown.length>=l.length;
  $$('.hpill').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hft===HF.type)));
}
/* Bande de confiance (sur toutes les pages, au-dessus du footer) */
function trustBand(){
  const I={
    box:'<svg viewBox="0 0 24 24"><path d="M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z"/><path d="M3.5 7.2L12 12l8.5-4.8M12 12v9.5"/></svg>',
    ok:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.7"/></svg>',
    heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.3-8.6-8.8C2.3 8 4.2 5 7.1 5c1.9 0 3.3 1 4.9 2.7C13.6 6 15 5 16.9 5c2.9 0 4.8 3 3.7 6.2C19 15.7 12 20 12 20z"/></svg>'
  };
  const it=[[I.box,'tr1t','tr1d'],[I.ok,'tr2t','tr2d'],[IC.truck,'tr3t','tr3d'],[I.heart,'tr4t','tr4d']];
  return '<section class="trust"><img class="trust-m" src="/p/mascot-sticker.webp" alt="" width="560" height="672" loading="lazy"><div class="trust-in pad w-lg">'
    +it.map(x=>'<div class="trs"><span class="tr-i">'+x[0]+'</span><div><b>'+t(x[1])+'</b><small>'+t(x[2])+'</small></div></div>').join('')+'</div></section>';
}
function viewHome(){
  const inStock=it=>it&&+it.s.stock>0;
  const pop=[];
  SERIES.filter(s=>s.feat&&s.vols.length).forEach(s=>{ const it=s.vols.map(v=>byId(s.k+'-'+v)).find(inStock); if(it) pop.push(it); });
  const seen=new Set(pop.map(x=>x.id));
  ITEMS.forEach(it=>{ if(pop.length<4&&inStock(it)&&!seen.has(it.id)){ pop.push(it); seen.add(it.id); } });
  const best=pop.slice(0,4);
  if(!ITEMS.length) return heroHtml()+emptyState();
  return heroHtml()+catTiles()
    +(best.length?'<section class="sec"><div class="sec-in pad w-lg"><div class="sec-top"><h2 class="sec-h">'+t('best_h')+'</h2><button class="lnk" type="button" data-hft="all">'+t('see_all')+IC.arrow+'</button></div><div class="grid">'+best.map(card).join('')+'</div></div></section>':'')
    +homeAll();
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
  const f={genre:[],lang:'all',cond:'all',stock:'all',type:'all',series:'all',min:PMIN,max:PMAX,sort:'new',q:'',page:1,turl:''};
  if(q.type&&(TYPES.includes(q.type)||q.type==='goods')){ f.type=q.type; f.turl=q.type; }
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
    (F.type==='all'||it.s.type===F.type||(F.type==='goods'&&isGood(it.s.type)))&&(F.lang==='all'||it.s.lang===F.lang)&&(F.cond==='all'||it.s.used===(F.cond==='used'))&&(F.series==='all'||univ(it.s)===F.series)&&(F.stock==='all'||+it.s.stock>0)
    &&(!F.genre.length||F.genre.some(g=>it.s.genres.includes(g)))&&it.price<=F.max&&it.price>=F.min
    &&(!q||qHit(itemHay(it),q)));
  const inStock=it=>+it.s.stock>0?1:0;
  if(F.sort==='new') l.sort((a,b)=>inStock(b)-inStock(a)||grp(a)-grp(b)||b.order-a.order);
  else if(F.sort==='lo') l.sort((a,b)=>inStock(b)-inStock(a)||grp(a)-grp(b)||a.price-b.price||b.order-a.order);
  else if(F.sort==='hi') l.sort((a,b)=>inStock(b)-inStock(a)||grp(a)-grp(b)||b.price-a.price||b.order-a.order);
  else l.sort((a,b)=>inStock(b)-inStock(a)||grp(a)-grp(b)||itemTitle(a).localeCompare(itemTitle(b)));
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
  /* Une ligne par série (pas par tome), et seulement les choix présents dans le catalogue. */
  const uni=new Map(); SERIES.forEach(x=>{ const u=univ(x); if(u&&!uni.has(u)) uni.set(u,univName(x)); });
  const serOpts='<option value="all">'+t('all_series')+'</option>'+[...uni].sort((a,b)=>a[1].localeCompare(b[1])).map(([u,n])=>'<option value="'+esc(u)+'"'+(F.series===u?' selected':'')+'>'+esc(n)+'</option>').join('');
  const has=fn=>ITEMS.some(it=>fn(it.s)), all=k=>chip(k,'all',t('all'));
  const fgrp=(ti,body)=>'<div><h3 class="fg-t">'+ti+'</h3>'+body+'</div>', chips=b=>'<div class="chips">'+b+'</div>';
  return '<section class="page pad w-xl"><div class="cat-head"><div><h1 id="chTitle">'+catHead().title+'</h1><p class="sr" aria-live="polite"><b id="ccount"></b></p></div></div>'
   +'<div class="cat-tools"><div class="sbar">'+IC.search+'<input type="search" id="cq" value="'+esc(F.q)+'" placeholder="'+t('cq_ph')+'" aria-label="'+t('cq_ph')+'" autocomplete="off"></div>'
   +'<select class="sel" id="csort" aria-label="'+t('sort_aria')+'">'+sortOpts+'</select></div>'
   +'<div class="fbar">'
   +'<div class="fbar-act"><details class="fpanel" id="fpanel"><summary>'+t('filters')+'<span class="fcount" id="fcount">0</span>'+IC.down+'</summary>'
    +'<div class="fpanel-b">'
     +'<div class="fpanel-h"><b>'+t('filters')+'</b><button class="fclose" type="button" id="fclose" aria-label="'+t('sm_close')+'"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
     +'<div class="fcol">'
      +fgrp(t('f_cat'),chips(all('type')+TYPES.filter(k=>has(x=>x.type===k)).map(k=>chip('type',k,t('ty_'+k))).join('')))
      +fgrp(t('stock_lbl'),chips(all('stock')+chip('stock','in',t('f_in'))))
      +fgrp(t('cond'),chips(all('cond')+['new','used'].map(c=>chip('cond',c,t('cond_'+c))).join('')))
      +fgrp(t('price'),'<div class="rng2"><div class="rng-vals"><label class="rngf"><input id="rmin" type="number" inputmode="numeric" min="'+PMIN+'" max="'+PMAX+'" step="100" value="'+F.min+'" aria-label="'+t('price')+' min"><span>'+t('cur')+'</span></label><span class="rng-sep">\u2013</span><label class="rngf"><input id="rmax" type="number" inputmode="numeric" min="'+PMIN+'" max="'+PMAX+'" step="100" value="'+F.max+'" aria-label="'+t('up_to')+'"><span>'+t('cur')+'</span></label></div></div>')
     +'</div>'
     +'<div class="fcol">'
      +fgrp(t('series'),'<select class="sel" style="width:100%" id="cseries" aria-label="'+t('series')+'">'+serOpts+'</select>')
      +fgrp(t('genre'),chips(DEMOS.concat(GENRES).filter(g=>has(x=>x.genres.includes(g))).map(g=>chip('genre',g,t('g_'+g))).join('')))
      +fgrp(t('language'),chips(all('lang')+['fr','en','ar'].filter(l=>has(x=>x.lang===l)).map(l=>chip('lang',l,t('lang_'+l))).join('')))
     +'</div>'
     +'<div class="fpanel-f"><button class="btn soft" type="button" id="freset3">'+t('reset')+'</button><button class="btn" type="button" id="fshow"></button></div>'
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
  if(F.stock!=='all') a.push({k:'stock',v:F.stock,l:t('f_in')});
  if(F.cond!=='all') a.push({k:'cond',v:F.cond,l:t('cond_'+F.cond)});
  if(F.type!=='all'&&F.type!==F.turl) a.push({k:'type',v:F.type,l:t('ty_'+F.type)});
  if(F.series!=='all'){ const s=SERIES.find(x=>univ(x)===F.series); a.push({k:'series',v:F.series,l:s?univName(s):F.series}); }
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
    else on=F[k]===v;
    b.setAttribute('aria-pressed',String(on));
  });
  $('#cgrid').innerHTML=shown.length?shown.map(card).join(''):'<div class="empty" style="grid-column:1/-1"><h2>'+t('no_res')+'</h2><button class="btn ghost" type="button" id="creset2">'+t('reset')+'</button></div>';
  $('#cmoreW').hidden=shown.length>=list.length;
  const fs=$('#fshow'); if(fs){ fs.textContent=list.length?t(list.length===1?'f_show1':'f_show',{n:list.length}):t('f_show0'); fs.disabled=!list.length; }
  const v1=$('#rmin'), v2=$('#rmax');
  if(v1&&v2){ v1.value=F.min; v2.value=F.max; }
  const ac=activeChips(), fc=$('#fcount'), fp=$('#fpanel');
  if(fc) fc.textContent=ac.length;
  if(fp) fp.classList.toggle('has',ac.length>0);
}


/* ---- Produit ---- */
/* Univers d'un produit d'après son nom : « Naruto — Tome 7 » → naruto ; « Peluche Gojo — Jujutsu Kaisen » → jujutsu kaisen. */
const univName=s=>(isGood(s.type)?s.name.replace(/^.*\s[—-]\s/,''):s.name.replace(/\s*[—-]?\s*\btomes?\b.*$/i,'')).trim();
const univ=s=>nrm(univName(s));
const tomeN=it=>+(/\btomes?\s*(\d+)/i.exec(it.s.name)||[0,it.vol])[1];
/* Suggestions : en stock d'abord, puis même univers (tome suivant en premier), même catégorie, même famille. */
function related(it){
  const u=univ(it.s), n=tomeN(it), same=x=>{ const v=univ(x.s); return !!u&&!!v&&(v===u||v.startsWith(u+' ')||u.startsWith(v+' ')); };
  const rank=x=>same(x)?(x.s.type===it.s.type?0:1):x.s.type===it.s.type?2:isGood(x.s.type)===isGood(it.s.type)?3:4;
  const near=x=>{ const d=tomeN(x)-n; return d>0?d:1000-d; };
  const l=ITEMS.filter(x=>x!==it).map(x=>{ const k=rank(x); return {x,o:+x.s.stock>0?0:1,k,d:k===0&&!isGood(it.s.type)?near(x):Math.random()}; })
    .sort((a,b)=>a.o-b.o||a.k-b.k||a.d-b.d).slice(0,4);
  return {l:l.map(y=>y.x),same:l.length>0&&l.every(y=>y.k<2)};
}
function viewProduct(id){
  const it=byId(id); if(!it) return viewHome();
  const more=MORE_CACHE[it.id]||(MORE_CACHE[it.id]=related(it));
  const fav=favs.includes(it.id), gl=it.s.genres.map(g=>t('g_'+g)).join(', ');
  const stock=Math.max(0,+it.s.stock||0), oos=stock<=0;
  const max=oos?1:stock;
  const stockLine=oos?esc(t('oos')):esc(t('in_stock',{n:stock}));
  const sheet='<dl><dt>'+t('cond')+'</dt><dd>'+t(it.s.used?'cond_used':'cond_new')+'</dd>'+(isGood(it.s.type)?'':'<dt>'+t('p_lang')+'</dt><dd>'+t('lang_'+it.s.lang)+'</dd>')+'<dt>'+t('p_type')+'</dt><dd>'+t('ty_'+it.s.type)+'</dd>'+(isGood(it.s.type)?'':'<dt>'+t('p_genre')+'</dt><dd>'+esc(gl)+'</dd>')+(it.s.author?'<dt>'+t('p_author')+'</dt><dd>'+esc(it.s.author)+'</dd>':'')+'<dt>'+t('stock_lbl')+'</dt><dd'+(oos?' style="color:#c0392b;font-weight:700"':'')+'>'+stockLine+'</dd></dl>';
  const qtyG=oos?'':'<div class="qty" role="group" aria-label="'+t('p_qty')+'"><button type="button" data-pq="-" aria-label="'+t('qty_less')+'">\u2212</button><output id="pdQty">1</output><button type="button" data-pq="+" aria-label="'+t('qty_more')+'">+</button></div>';
  const addBtn=oos
    ?'<button class="btn atc" type="button" id="pdAdd" disabled aria-disabled="true"><span class="atc-i">'+IC.cart+'</span><span class="atc-l">'+t('oos')+'</span></button>'
    :'<button class="btn atc" type="button" id="pdAdd" data-add="'+it.id+'" data-price="'+it.price+'" data-max="'+max+'"><span class="atc-i">'+IC.cart+'</span><span class="atc-l">'+t('p_add_later')+'</span><span class="atc-ok" aria-hidden="true">'+ICK+t('p_added')+'</span></button>';
  const pin='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>';
  return '<section class="page pad w-lg"><a class="pd-back" href="/catalogue">'+IC.arrow+t('back_shop')+'</a>'
   +'<div class="pd"><div class="pd-c">'+itemCover(it,1,900)+badges(it)+'</div><div>'
   +'<p class="c-ser">'+esc(serTag(it))+'</p><h1>'+esc(itemTitle(it))+'</h1>'
   +'<div class="prline"><b>'+fmt(it.price)+'</b>'+(it.old?'<s>'+fmt(it.old)+'</s><span class="save">-'+fmt(it.old-it.price)+'</span>':'')+'</div>'
   +'<div class="pd-row1">'+qtyG+addBtn+'</div>'
   +'<div class="pd-row2">'+(oos?'':'<button class="btn buy" type="button" data-buy="'+it.id+'">'+t('buy_now')+'</button>')
   +'<button class="btn fvb" type="button" data-fav="'+it.id+'" aria-pressed="'+fav+'">'+IC.heart+'<span>'+t('p_fav_add')+'</span></button></div>'
   +'<div class="pd-det"><h3>'+t('p_det')+'</h3><p class="pd-desc">'+(it.s.desc?esc(it.s.desc).replace(/\n/g,'<br>'):t('p_nod'))+'</p>'+sheet+'</div>'
   +'</div></div>'
   +(more.l.length?'<div class="sh-c more-h"><h2 class="sec-h">'+t(more.same?'p_more':'p_also')+SPARK+'</h2></div><div class="grid">'+more.l.map(card).join('')+'</div>':'')+'</section>';
}

/* ---- Panier ---- */
/* Communes de la wilaya (liste d'Anderson) : un menu comme pour la wilaya, sinon saisie libre. */
const COMS={};
function comField(list){
  if(list&&list.length) return '<select id="f-com" autocomplete="address-level2" aria-describedby="e-com"><option value="">'+t('choose_com')+'</option>'+list.map(c=>'<option'+(c===form.com?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>';
  return '<input id="f-com" autocomplete="address-level2" placeholder="Ex : El Harrach" value="'+esc(form.com||'')+'" aria-describedby="e-com">';
}
function loadCom(w){
  const box=()=>{ const b=$('#com-box'), sel=$('#f-wil'); if(b&&sel&&sel.value===String(w)) b.innerHTML=comField(COMS[w]); };
  if(!w) return;
  if(COMS[w]){ box(); return; }
  apiReq('/api/orders/communes?w='+encodeURIComponent(w),{timeout:12000})
    .then(l=>{ COMS[w]=Array.isArray(l)?l:[]; box(); })
    .catch(()=>{ COMS[w]=[]; box(); });
}
const wilOpts=sel=>'<option value="">'+t('choose_wilaya')+'</option>'+WILAYAS.map((w,i)=>'<option value="'+(i+1)+'"'+(String(i+1)===String(sel)?' selected':'')+'>'+(i+1)+' - '+esc(w)+'</option>').join('');
function viewCart(){
  const ids=Object.keys(cart);
  if(!ids.length) return '<section class="page pad w-lg"><h1>'+t('cart_title')+'</h1><hr class="rule"><div class="empty"><span class="big"><svg viewBox="0 0 24 24" style="fill:none">'+IC.cart.replace(/<\/?svg[^>]*>/g,'')+'</svg></span><h2>'+t('cart_empty')+'</h2><p>'+t('cart_empty_d')+'</p><a class="btn" href="/catalogue">'+t('browse_cat')+'</a></div></section>';
  const lines=ids.map(id=>{
    const it=byId(id), ti=itemTitle(it);
    return '<div class="ln"><span class="th">'+itemCover(it)+'</span><div><p class="ser">'+esc(serTag(it))+'</p><p class="tt">'+esc(ti)+'</p><p class="up">'+t('unit_price')+' : '+fmt(it.price)+'</p></div>'
     +'<div class="qty" role="group" aria-label="'+esc(ti)+'"><button type="button" data-dec="'+id+'" aria-label="'+t('qty_less')+'">\u2212</button><output>'+cart[id]+'</output><button type="button" data-inc="'+id+'" aria-label="'+t('qty_more')+'">+</button></div>'
     +'<p class="lp">'+fmt(it.price*cart[id])+'</p><button class="tr" type="button" data-rm="'+id+'" aria-label="'+t('remove')+' : '+esc(ti)+'">'+IC.trash+'</button></div>';
  }).join('');
  return '<section class="page pad w-lg"><h1>'+t('cart_title')+'</h1><hr class="rule"><div class="two"><div class="panel">'+lines+'</div>'
   +'<aside class="panel sumb"><h2>'+t('summary')+'</h2><p class="lab">'+IC.pin+t('est_ship')+'</p><select class="sel" id="cwil" aria-label="'+t('f_wilaya')+'">'+wilOpts(wilaya)+'</select>'
   +'<div class="rates"><h3>'+t('est_rates')+'</h3><div><span>'+IC.truck+t('ship_home')+'</span><b data-sh="home">'+fmt(shipFor('home'))+'</b></div><div><span>'+IC.shop+t('ship_desk')+'</span><b data-sh="stopdesk">'+fmt(shipFor('stopdesk'))+'</b></div></div>'
   +'<div class="trow"><span>'+t('prod_total')+'</span><b>'+fmt(cartSum())+'</b></div><a class="btn block" href="/checkout">'+t('place_order')+'</a><p class="fine">'+t('ship_note')+'</p></aside></div></section>';
}

/* ---- Commande ---- */
function viewCheckout(ok){
  if(ok) return '<section class="page pad w-lg"><div class="panel ok-box"><span class="ok-ic"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg></span><h2>'+t('ok_t')+'</h2><p>'+t('ok_d')+'</p><div class="ok-acts"><a class="btn" href="/">'+t('ok_home')+'</a><a class="btn ghost" href="/catalogue">'+t('browse_cat')+'</a></div></div></section>';
  if(!cartCount()) return viewCart();
  const lines=Object.keys(cart).map(id=>{const it=byId(id);return '<div class="co-line"><span class="th">'+itemCover(it)+'</span><span class="lt"><b>'+esc(itemTitle(it))+'</b><small>'+t('unit_price')+' : '+fmt(it.price)+' \u00d7 '+cart[id]+'</small></span><b class="lp">'+fmt(it.price*cart[id])+'</b></div>';}).join('');
  return '<section class="page pad w-lg">'
   +'<a class="co-back" href="/cart">'+t('co_back')+'</a>'
   +'<h1 class="co-h1">'+t('co_fin')+'</h1>'
   +'<div class="two">'
   +'<form class="panel" id="order" novalidate style="padding:26px">'
     +'<h2 class="co-h2">'+t('co_info')+'</h2>'
     +'<div class="fld"><label for="f-name">'+t('f_name')+' <span class="req">*</span></label><input id="f-name" autocomplete="name" placeholder="Ex : Yacine Benali" value="'+esc(form.name)+'" aria-describedby="e-name"><p class="err" id="e-name" hidden></p></div>'
     +'<div class="fld"><label for="f-phone">'+t('f_phone')+' <span class="req">*</span></label><input id="f-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Ex : 0550123456" value="'+esc(form.phone)+'" aria-describedby="e-phone"><p class="err" id="e-phone" hidden></p></div>'
     +'<div class="co-2">'
       +'<div class="fld"><label for="f-wil">'+t('f_wilaya')+' <span class="req">*</span></label><select id="f-wil" aria-describedby="e-wil">'+wilOpts(wilaya)+'</select><p class="err" id="e-wil" hidden></p></div>'
       +'<div class="fld"><label for="f-com">'+t('f_com')+' <span class="req">*</span></label><span id="com-box">'+comField(COMS[wilaya])+'</span><p class="err" id="e-com" hidden></p></div>'
     +'</div>'
      +'<fieldset><legend class="co-legend">'+t('ship_method')+'</legend>'
        +'<div class="ship-cards">'
          +'<label class="ship-card"><input type="radio" name="ship" value="home"'+(shipM==='home'?' checked':'')+'><span class="ship-card-txt"><span class="ship-card-title">'+t('ship_home')+'</span><span class="ship-card-sub">'+t('ship_home_sub')+'</span></span><b data-sh="home">'+fmt(shipFor('home'))+'</b></label>'
          +'<label class="ship-card"><input type="radio" name="ship" value="stopdesk"'+(shipM==='stopdesk'?' checked':'')+'><span class="ship-card-txt"><span class="ship-card-title">'+t('ship_desk')+'</span><span class="ship-card-sub">'+t('ship_desk_sub')+'</span></span><b data-sh="stopdesk">'+fmt(shipFor('stopdesk'))+'</b></label>'
        +'</div>'
      +'</fieldset>'
     +'<div class="fld"><label for="f-addr">'+t('f_addr')+' <span class="req">*</span></label><input id="f-addr" autocomplete="street-address" placeholder="Ex : Rue 12, bâtiment 4, 3e étage…" value="'+esc(form.addr)+'" aria-describedby="e-addr"><p class="err" id="e-addr" hidden></p></div>'
     +'<div class="fld" style="margin-bottom:0"><label for="f-notes">'+t('co_notes')+'</label><textarea id="f-notes" placeholder="'+t('f_notes_ph')+'">'+esc(form.notes)+'</textarea></div>'
   +'</form>'
   +'<aside class="panel sumb">'
     +'<h2>'+t('co_order')+'</h2>'
     +lines
     +'<div class="cp-box"><label for="f-cp">'+t('cp_label')+'</label><div class="cp-row"><input id="f-cp" placeholder="RAY10" autocomplete="off" autocapitalize="characters" spellcheck="false" value="'+esc(coupon?coupon.code:'')+'"'+(coupon?' readonly':'')+' aria-describedby="e-cp"><button class="btn soft sm" type="button" data-cp>'+t(coupon?'cp_remove':'cp_apply')+'</button></div><p class="err" id="e-cp" role="alert" hidden></p></div>'
     +'<div class="trow" style="margin-top:14px"><span>'+t('co_sub')+'</span><b>'+fmt(cartSum())+'</b></div>'
     +'<div class="trow" id="ckDiscRow"'+(cpDisc()?'':' hidden')+'><span>'+t('cp_disc')+(coupon?' ('+esc(coupon.code)+')':'')+'</span><b id="ckDisc">-'+fmt(cpDisc())+'</b></div>'
     +'<div class="trow"><span>'+t('ship_cost')+'</span><b id="ckShip">'+fmt(shipCost())+'</b></div>'
     +'<div class="trow big"><span>'+t('total')+'</span><b id="ckTot">'+fmt(ckTotal())+'</b></div>'
      +(TS_SITE?'<div class="co-ts" style="margin:14px 0 6px"><p style="font-size:13px;margin:0 0 8px">'+t('co_captcha')+'</p><div id="cf-ts" style="min-height:66px"></div><p class="err" id="cf-ts-err" hidden></p></div>':'')
      +'<button class="btn block" type="submit" form="order">'+t('confirm')+'</button><p class="err" id="e-net" role="alert" hidden></p>'
   +'</aside>'
   +'</div></section>';
}
function setErr(id,msg){ const i=$('#'+(id==='wil'?'f-wil':'f-'+id)),e=$('#e-'+id); if(msg){e.textContent=msg;e.hidden=false;i.setAttribute('aria-invalid','true');}else{e.hidden=true;i.removeAttribute('aria-invalid');} return !msg; }
/* ---- Turnstile (vérification anti-robot) ---- */
let tsWidget=null, tsLoading=null, tsFails=0;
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
    /* En cas d'échec ou d'expiration, Cloudflare relance seul la vérification. */
    tsWidget=ts.render(box,{sitekey:TS_SITE,theme:'light',language:lang==='ar'?'ar':'fr','refresh-expired':'auto','retry':'auto','retry-interval':4000,
      'error-callback':()=>{ tsFails++; if(tsFails<=3) setTimeout(()=>{ if($('#cf-ts')) resetTurnstile(); },2500); return true; },
      callback:()=>{ tsFails=0; const e=$('#cf-ts-err'); if(e) e.hidden=true; }});
  }catch(e){ tsLoading=null; setTimeout(()=>{ if($('#cf-ts')&&!window.turnstile) mountTurnstile(); },3000); }
}
function tsToken(){ const el=document.querySelector('input[name="cf-turnstile-response"]'); return el?String(el.value||''):''; }
function resetTurnstile(){ if(tsWidget!=null&&window.turnstile){ try{ window.turnstile.reset(tsWidget); }catch(e){} } }
function tsError(msg){ const e=$('#cf-ts-err'); if(e){ e.textContent=msg; e.hidden=false; } toast(msg); }
let ordBusy=false;
/* Même commande renvoyée après une coupure : même référence, le serveur ne l'enregistre qu'une fois. */
function orderRef(sig){
  try{ const p=JSON.parse(sessionStorage.getItem('rs_try')||'null'); if(p&&p.sig===sig) return p.ref; }catch(x){}
  const ref='CMD-'+Date.now().toString(36).toUpperCase().slice(-6)+Math.random().toString(36).slice(2,4).toUpperCase();
  try{ sessionStorage.setItem('rs_try',JSON.stringify({sig,ref})); }catch(x){}
  return ref;
}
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
  try{ if($('#f-rem')&&$('#f-rem').checked) localStorage.setItem('rs_checkout_form',JSON.stringify({name:form.name,phone:form.phone,wil:wilaya,com:com,addr:form.addr})); else localStorage.removeItem('rs_checkout_form'); }catch(x){}

  const ref=orderRef(JSON.stringify([name,phone,wil,com,addr,notes,shipM,coupon&&coupon.code,cart]));
  const lines=Object.keys(cart).map(id=>{ const it=byId(id); return {id,k:it.s.k,title:itemTitle(it),qty:cart[id],price:it.price,img:it.s.img||'',style:it.s.style,a:it.s.a,b:it.s.b,vol:it.vol,short:it.s.short||it.s.name,author:it.s.author||''}; });
  const sub=cartSum(), sc=shipCost(), disc=cpDisc(), tot=sub-disc+sc;
  const order={id:ref,date:new Date().toISOString(),name,phone,wil:wilName(wil),com,addr,notes,ship:shipM,shipCost:sc,sub,disc,promo:coupon?coupon.code:'',total:tot,status:'new',lines};
  ordBusy=true;
  const sb=document.querySelector('button[form="order"]'); if(sb) sb.disabled=true;
  const en=$('#e-net'); if(en) en.hidden=true;
  let srv=null;
  try{
    srv=await apiReq('/api/orders',{method:'POST',timeout:25000,body:{ref,name,phone,wilaya:order.wil,com,addr,notes,shipMethod:shipM,lines,coupon:coupon?coupon.code:undefined,turnstileToken:tsTok}});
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
      if(x.body&&x.body.coupon){ coupon=null; ckRefresh(); }
      toast((x.body&&x.body.error)||'La commande n\u2019a pas pu être enregistrée. Réessaie.');
      return;
    }
    srv=null;
  }
  if(!srv||!srv.id){
    /* Pas de réponse : on garde le panier et le formulaire, le client renvoie lui-même. */
    ordBusy=false; if(sb) sb.disabled=false;
    resetTurnstile();
    if(en){ en.textContent=t('co_net'); en.hidden=false; }
    return;
  }
  try{ sessionStorage.removeItem('rs_try'); }catch(x){}
  order._srvId=srv.id;
  if(srv.subTotal!=null) order.sub=Number(srv.subTotal);
  if(srv.shipCost!=null) order.shipCost=Number(srv.shipCost);
  if(srv.discount!=null) order.disc=Number(srv.discount);
  if(srv.total!=null) order.total=Number(srv.total);
  if(srv.wa_url) order.wa_url=srv.wa_url;
  orders.unshift(order); saveOrders();
  cart={}; coupon=null; form.notes=''; save(); updateHdr(); ordBusy=false;
  refreshStock(false);
  $('#app').innerHTML=viewCheckout(true); window.scrollTo(0,0);
}
function ckRefresh(){
  const d=cpDisc(), r=$('#ckDiscRow');
  if(r){ r.hidden=!d; $('#ckDisc').textContent='-'+fmt(d); r.querySelector('span').textContent=t('cp_disc')+(coupon?' ('+coupon.code+')':''); }
  const tt=$('#ckTot'); if(tt) tt.textContent=fmt(ckTotal());
  const bt=document.querySelector('[data-cp]'); if(bt) bt.textContent=t(coupon?'cp_remove':'cp_apply');
  const i=$('#f-cp'); if(i){ i.readOnly=!!coupon; if(!coupon) i.value=''; }
  const e=$('#e-cp'); if(e) e.hidden=true;
}
async function applyCoupon(){
  if(coupon){ coupon=null; ckRefresh(); return; }
  const inp=$('#f-cp'), err=$('#e-cp'); if(!inp) return;
  const code=inp.value.trim().toUpperCase(); if(!code){ inp.focus(); return; }
  try{
    const r=await apiReq('/api/settings/coupon',{method:'POST',body:{code,sub:cartSum()}});
    coupon={code:r.code,type:r.type,value:+r.value||0,min:+r.min||0}; ckRefresh(); toast(t('cp_ok'));
  }catch(x){ err.textContent=(x&&x.body&&x.body.error)||t('cp_bad'); err.hidden=false; inp.focus(); }
}
document.addEventListener('click',e=>{ if(e.target.closest('[data-cp]')){ e.preventDefault(); applyCoupon(); } });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.id==='f-cp'){ e.preventDefault(); applyCoupon(); } });
function viewNotFound(){
  return '<section class="page pad w-lg"><div class="empty"><span class="big"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg></span><h2>Page introuvable</h2><p>La page demandée n\u2019existe pas ou n\u2019est plus disponible.</p><a class="btn" href="/">Retour à l\u2019accueil</a></div></section>';
}

/* ---- Favoris / Livraison ---- */
function viewFavs(){
  const head='<h1>'+t('fav_title')+'</h1><p class="sub">'+t('fav_sub',{n:favs.length})+'</p><hr class="rule">';
  if(!favs.length) return '<section class="page pad w-lg">'+head+'<div class="empty"><span class="big"><svg viewBox="0 0 24 24">'+IC.heart.replace(/<\/?svg[^>]*>/g,'')+'</svg></span><h2>'+t('fav_empty')+'</h2><p>'+t('fav_empty_d')+'</p><a class="btn" href="/catalogue?type=manga">'+t('browse_manga')+'</a></div></section>';
  return '<section class="page pad w-xl">'+head+'<div class="grid">'+favs.map(id=>card(byId(id))).join('')+'</div></section>';
}
const shipMin=i=>{ const r=SHIP_FEES?Object.keys(SHIP_FEES).map(k=>SHIP_FEES[k][i]||SHIP_FEES[k][0]).filter(v=>v>0):[]; return r.length?Math.min(...r):(i?SHIP.stopdesk:SHIP.home); };
const shLook=w=>w?'<span>'+t('ship_home')+' : <b>'+fmt(shipFor('home',w))+'</b></span><span>'+t('ship_desk')+' : <b>'+fmt(shipFor('stopdesk',w))+'</b></span>':'';
function viewShipping(){
  const st=[['s1t','s1d'],['s2t','s2d'],['s3t','s3d']];
  return '<section class="page pad w-lg"><h1>'+t('sh_title')+'</h1><hr class="rule"><div class="steps">'
   +st.map((s,i)=>'<button class="flip-c" type="button" data-flip aria-pressed="false"><span class="flip-in"><span class="face f"><span class="num">'+(i+1)+'</span><span class="ft">'+t(s[0])+'</span></span><span class="face b"><span class="fb">'+t(s[1])+'</span></span></span></button>').join('')+'</div>'
   +'<h2 class="sec-h" style="margin:56px 0 24px;font-size:clamp(22px,3vw,34px)">'+t('sh_rates')+'</h2>'
   +'<div class="plans"><div class="plan hot"><span class="pl">'+IC.truck+t('ship_home')+'</span><b>'+fromP(shipMin(0))+'</b></div><div class="plan"><span class="pl">'+IC.shop+t('ship_desk')+'</span><b>'+fromP(shipMin(1))+'</b></div></div>'
   +'<div class="panel sh-look"><label for="shW">'+t('sh_look')+'</label><select id="shW" class="sel">'+wilOpts(wilaya)+'</select><p id="shOut" aria-live="polite">'+shLook(wilaya)+'</p></div></section>';
}

/* ---- Pied de page ---- */
function renderFoot(){
  const L=(h,k)=>'<li><a href="'+h+'">'+t(k)+'</a></li>';
  const S=(h,ic,name,k)=>'<li><a class="fs" href="'+h+'" target="_blank" rel="noopener"><span class="fs-i">'+ic+'</span><span><b>'+name+'</b><small>'+t(k)+'</small></span></a></li>';
  $('#foot').innerHTML=trustBand()
   +'<div class="foot-in pad w-lg">'
   +'<div class="fb"><a class="logo" href="/" aria-label="raystore"><img class="logo-wm" src="/p/logotype-blanc.svg" alt="raystore" width="1903" height="311"></a><p class="ft1">'+t('foot_tag')+'</p><p class="ft2">'+t('foot_cod')+'</p></div>'
   +'<div><h4>'+t('f_shop')+'</h4><ul>'+L('/catalogue','nav_catalogue')+L('/catalogue?type=manga','nav_manga')+L('/catalogue?type=novel','nav_novel')+L('/catalogue?type=goods','nav_goods')+'</ul></div>'
   +'<div><h4>'+t('f_help')+'</h4><ul>'+L('/shipping','f_ship')+L('/favorites','a_fav')+L('/cart','a_cart')+'</ul></div>'
   +'<div><h4>'+t('f_contact_h')+'</h4><ul class="fsoc">'+S('https://wa.me/'+STORE.whatsapp,IC.wa,'WhatsApp','f_wa_d')+S(STORE.instagram,IC.insta,'Instagram','f_ig_d')+'</ul></div>'
   +'</div>'
   +'<div class="foot-b pad w-lg"><a class="copy-lnk" href="#/admin">\u00a9 '+new Date().getFullYear()+' raystore. '+t('f_copy')+'</a><span>'+t('foot_cod')+'</span></div>';
}

/* ================= ADMIN ================= */
let admOK=false; try{ admOK=sessionStorage.getItem('rs_admin')==='1'&&!!apiTok(); }catch(x){}
let ordSynced=false;
function mapSrvOrder(o){
  return { _srvId:o.id, id:o.ref||o.id, date:o.created_at||o.date, name:o.name, phone:o.phone, wil:o.wilaya, com:o.com||'', addr:o.addr||'', notes:o.notes||'', ship:o.ship_method, shipCost:Number(o.ship_cost)||0, sub:Number(o.sub_total)||0, total:Number(o.total)||0, status:o.status||'new', lines:Array.isArray(o.lines)?o.lines:[], carrier:o.carrier||'', tracking:o.tracking||'', tracking_status:o.tracking_status||'', label_url:o.label_url||'', note:o.admin_note||'', promo:o.promo_code||'', disc:Number(o.discount)||0 };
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
const AD={q:'',type:'all',stock:'all',ost:'all',osel:{}};
let CARR=null, CARR_P=null, PX=null, amO='';
const CARRN={anderson:'Anderson Delivery',yalidine:'Yalidine',zr:'ZR Express'};
function ensureCarr(){
  if(CARR) return Promise.resolve(CARR);
  if(!CARR_P) CARR_P=apiReq('/api/orders/carriers',{auth:true,timeout:12000})
    .then(d=>{ CARR={yalidine:!!(d&&d.yalidine),zr:!!(d&&d.zr),anderson:!!(d&&d.anderson)}; return CARR; })
    .catch(()=>{ CARR={yalidine:false,zr:false,anderson:false}; return CARR; });
  return CARR_P;
}
/* Liste noire et codes promo : réservés à l'admin, chargés à la demande. */
let PRIV=null, PRIV_P=null;
function ensurePriv(){
  if(PRIV) return Promise.resolve(PRIV);
  if(!PRIV_P) PRIV_P=apiReq('/api/settings/private',{auth:true,timeout:12000})
    .then(d=>{ PRIV={blacklist:Array.isArray(d&&d.blacklist)?d.blacklist:[],coupons:Array.isArray(d&&d.coupons)?d.coupons:[],fees_at:+(d&&d.fees_at)||0,costs:(d&&d.costs)||{},return_fee:d&&d.return_fee}; return PRIV; })
    .catch(()=>{ PRIV_P=null; PRIV={blacklist:[],coupons:[],fees_at:0,costs:{},err:true}; return PRIV; });
  return PRIV_P;
}
function privSet(key,list,msg){
  if(!PRIV||PRIV.err){ toast('Données admin indisponibles, recharge la page'); return; }
  const old=PRIV[key]; PRIV[key]=list; render();
  const o=amO&&!$('#am').hidden?curOrd():null; if(o) ordModal(o);
  apiReq('/api/settings/private',{method:'PUT',auth:true,body:{[key]:list}}).then(()=>toast(msg)).catch(()=>{ PRIV[key]=old; render(); syncFail(); });
}
const pkey=p=>String(p||'').replace(/\D/g,'').slice(-9);
const isBl=p=>!!(PRIV&&PRIV.blacklist.some(b=>pkey(b.phone)===pkey(p)));
function custOf(p){
  const k=pkey(p), l=orders.filter(o=>pkey(o.phone)===k);
  return {n:l.length, ok:l.filter(o=>o.status==='delivered').length, bad:l.filter(o=>o.status==='returned'||o.status==='cancelled').length, spent:l.filter(o=>o.status==='delivered').reduce((a,o)=>a+(+o.total||0),0)};
}
const risky=c=>c.bad>=2||(c.n>=2&&c.bad/c.n>=.5);
const curOrd=()=>orders.find(x=>(x._srvId||x.id)===amO);
const STAT={new:'Nouvelle',confirmed:'Confirmée',shipped:'Expédiée',delivered:'Livrée',cancelled:'Annulée',returned:'Retournée'};
const fmtA=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0DA';
const glab=g=>I18N.fr['g_'+g]||g;
const intl=p=>'213'+String(p).replace(/^0/,'');
const fdate=d=>{ try{ return new Date(d).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}); }catch(x){ return String(d); } };
const LOGO='<img src="/logo.png" alt="" width="40" height="40">';
const ICA={
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
  ticket:'<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4V8z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>',
  cog:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  copy:'<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>',
  coins:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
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
    localStorage.setItem('rs_data',JSON.stringify({seeded:DEF.series.map(x=>x.k),series:SERIES,soon:SOON,homesec:HOMESEC,hero:HERO,herocats:HEROCATS,catimg:CATIMG,store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk}}));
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
const serThumb=s=>'<span class="th">'+cover({title:s.short||s.name||'?',explicit:!!s.short,vol:isGood(s.type)?null:s.vols[0],style:s.style,a:s.a,b:s.b,img:s.img,w:120,pri:true})+'</span>';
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
   +'<button class="btn block" type="submit">Se connecter</button><a class="lnk" href="/">Retour à la boutique</a></form></div>';
}
function admShell(key,inner){
  const nn=orders.filter(o=>o.status==='new').length;
  const N=[['dash','Tableau de bord','/admin',ICA.dash,'Accueil'],['orders','Commandes','/admin/orders',ICA.bag,'Commandes'],['products','Produits','/admin/products',ICA.box,'Produits'],['coupons','Codes promo','/admin/coupons',ICA.ticket,'Codes'],['clients','Clients','/admin/clients',ICA.user,'Clients'],['stats','Bénéfices et wilayas','/admin/stats',ICA.coins,'Bénéfice'],['settings','Paramètres','/admin/settings',ICA.cog,'Réglages']];
  return '<div class="adm-shell" dir="ltr" lang="fr"><aside class="sidebar">'
   +'<a class="profile" href="#/admin" aria-label="Administration"><span class="avatar">'+LOGO+'</span><span class="details"><p class="name">'+esc(STORE.name)+'</p><p class="role">Admin</p></span></a>'
   +'<div class="scry" data-state="closed"><div class="scry-field"><div class="scry-pane"><input type="text" id="admQ" placeholder="Rechercher" aria-label="Rechercher dans le menu" autocomplete="off"></div></div><button class="scry-btn" type="button" aria-label="Rechercher" aria-expanded="false"><span class="scry-i s">'+IC.search+'</span><span class="scry-i x"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span></button></div>'
   +'<nav aria-label="Administration">'+N.map(n=>'<a class="item" data-k="'+n[0]+'" data-lbl="'+esc(n[1].toLowerCase())+'" href="#'+n[2]+'"'+(n[0]===key?' aria-current="page"':'')+'><span class="ic">'+n[3]+'</span><span class="lbl">'+n[1]+'</span><span class="lbl-s" aria-hidden="true">'+n[4]+'</span>'+(n[0]==='orders'&&nn?'<span class="badge">'+nn+'</span>':'')+'</a>').join('')+'</nav>'
   +'<div class="mtop">'+notifBtn()+N.filter(n=>n[0]==='settings').map(n=>'<a class="action" href="#'+n[2]+'" aria-label="'+n[1]+'" title="'+n[1]+'"'+(n[0]===key?' aria-current="page"':'')+'><span class="ic">'+n[3]+'</span></a>').join('')+'</div>'
   +'<div class="actions">'
     +'<a class="action" href="/" aria-label="Voir la boutique" title="Voir la boutique"><span class="ic">'+IC.shop+'</span></a>'+notifBtn()
     +'<button class="action" type="button" data-a="logout" aria-label="Déconnexion" title="Déconnexion"><span class="ic">'+ICA.out+'</span></button>'
   +'</div></aside>'
   +'<section class="adm-main">'+inner+'</section>'+notifPanel()+'</div>';
}
/* ---- Notifications colis (cloche de l'admin) : un événement par changement de statut chez le transporteur ---- */
const NOTIF={unread:0,items:[],open:false,loading:false,syncing:false,lastSync:0,timer:0};
const NI={
  bell:'<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/></svg>',
  sync:'<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/></svg>',
  box:'<svg viewBox="0 0 24 24"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
  truck:'<svg viewBox="0 0 24 24"><path d="M1 4h13v12H1zM14 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-6h6v6"/></svg>',
  ok:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  warn:'<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>'
};
function notifMeta(n){
  const tk=n.tracking||n.ref||'', cl=n.client?' ('+n.client+')':'', st=n.status||'';
  switch(n.kind){
    case 'ready': return {ic:NI.box,t:st,m:'Le colis '+tk+cl+' est enregistré chez le transporteur.'};
    case 'transit': return {ic:NI.truck,t:'Colis en route',m:'Le colis '+tk+cl+' : '+st+'.'};
    case 'office': return {ic:NI.home,t:'Colis arrivé au bureau',m:'Le colis '+tk+cl+' : '+st+'.'};
    case 'out': return {ic:NI.truck,t:'Colis en cours de livraison',m:'Le colis '+tk+' est sorti en livraison chez '+(n.client||'ton client')+'.'};
    case 'delivered': return {ic:NI.ok,t:'Colis livré',m:'Le colis '+tk+' a été livré à '+(n.client||'ton client')+'.'};
    case 'failed': return {ic:NI.warn,t:'Tentative de livraison échouée',m:'Le colis '+tk+cl+' : '+st+'.'};
    case 'returning': return {ic:NI.back,t:'Retour en cours',m:'Le colis '+tk+cl+' revient vers toi.'};
    case 'returned': return {ic:NI.back,t:'Colis retourné',m:'Le colis '+tk+cl+' t\u2019a été retourné.'};
    case 'problem': return {ic:NI.warn,t:st,m:'Problème sur le colis '+tk+cl+'.'};
    default: return {ic:NI.box,t:st,m:'Le colis '+tk+cl+' : '+st+'.'};
  }
}
function notifAgo(d){
  const s=(Date.now()-new Date(d).getTime())/1000;
  if(!(s>=0)||s<60) return 'à l\u2019instant';
  if(s<3600) return Math.floor(s/60)+' min';
  if(s<86400) return Math.floor(s/3600)+' h';
  if(s<7*86400) return Math.floor(s/86400)+' j';
  return new Date(d).toLocaleDateString('fr-FR');
}
function notifList(){
  if(NOTIF.loading&&!NOTIF.items.length) return '<p class="np-empty">Chargement\u2026</p>';
  if(!NOTIF.items.length) return '<p class="np-empty">Aucune notification pour l\u2019instant.<br><small>Chaque changement de statut d\u2019un colis s\u2019affichera ici.</small></p>';
  return NOTIF.items.map(n=>{ const m=notifMeta(n);
    return '<button type="button" class="np-it'+(n.read?'':' un')+' k-'+esc(n.kind||'info')+'" data-a="notif-go" data-id="'+esc(String(n.id))+'" data-o="'+esc(n.order_id)+'">'
      +'<span class="np-ic">'+m.ic+'</span><span class="np-tx"><span class="np-h"><b>'+esc(m.t)+'</b><time>'+notifAgo(n.created_at)+'</time></span><span class="np-m">'+esc(m.m)+'</span></span></button>'; }).join('');
}
function notifPanel(){
  return '<div class="npanel" id="npanel" role="dialog" aria-label="Notifications des colis"'+(NOTIF.open?'':' hidden')+'>'
    +'<div class="np-top"><b>Notifications</b>'+(NOTIF.unread?'<span class="np-n">'+NOTIF.unread+'</span>':'')
    +'<span class="np-acts"><button type="button" class="np-b'+(NOTIF.syncing?' spin':'')+'" data-a="notif-sync" title="Vérifier les colis maintenant" aria-label="Vérifier les colis maintenant">'+NI.sync+'</button>'
    +'<button type="button" class="np-b" data-a="notif-all" title="Tout marquer comme lu" aria-label="Tout marquer comme lu"'+(NOTIF.unread?'':' disabled')+'>'+NI.check+'</button></span></div>'
    +'<div class="np-list">'+notifList()+'</div></div>';
}
function notifBadge(cls){ return '<span class="'+cls+'"'+(NOTIF.unread?'':' hidden')+'>'+(NOTIF.unread>99?'99+':NOTIF.unread)+'</span>'; }
function notifAttrs(){ return ' data-a="notif" aria-label="Notifications des colis'+(NOTIF.unread?' ('+NOTIF.unread+' non lues)':'')+'" aria-expanded="'+NOTIF.open+'" aria-controls="npanel"'; }
/* bouton de la barre du haut (mobile) */
function notifBtn(){ return '<button type="button" class="action nbell"'+notifAttrs()+' title="Notifications"><span class="ic">'+NI.bell+'</span>'+notifBadge('nbadge')+'</button>'; }
function notifPaint(){
  document.querySelectorAll('.nbell').forEach(el=>{ el.outerHTML=notifBtn(); });
  const w=$('#npanel'); if(!w) return;
  const sc=$('.np-list'), top=sc?sc.scrollTop:0;
  w.outerHTML=notifPanel();
  const ns=$('.np-list'); if(ns) ns.scrollTop=top;
}
async function notifLoad(){
  if(!admOK) return;
  NOTIF.loading=true;
  try{ const d=await apiReq('/api/orders/notifications?limit=60',{auth:true}); if(d&&Array.isArray(d.items)){ NOTIF.items=d.items; NOTIF.unread=+d.unread||0; } }catch(x){}
  NOTIF.loading=false; notifPaint();
}
async function notifSync(force){
  if(NOTIF.syncing||(!force&&Date.now()-NOTIF.lastSync<3*60*1000)) return;
  NOTIF.syncing=true; NOTIF.lastSync=Date.now(); notifPaint();
  try{ await apiReq('/api/orders/sync-tracking',{method:'POST',auth:true,timeout:60000}); }catch(x){ if(force) toast('Vérification des colis impossible pour le moment'); }
  NOTIF.syncing=false; await notifLoad();
}
function notifStart(){
  if(NOTIF.timer||!admOK) return;
  notifLoad();
  NOTIF.timer=setInterval(()=>{ if(admOK&&document.visibilityState==='visible'&&/^\/admin(\/|$)/.test(route.path||'')) notifLoad(); },60000);
  document.addEventListener('visibilitychange',()=>{ if(admOK&&document.visibilityState==='visible'&&/^\/admin(\/|$)/.test(route.path||'')) notifLoad(); });
}
function notifToggle(open){
  NOTIF.open=open; notifPaint();
  if(open){ notifLoad(); notifSync(false); }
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
  if(p==='/admin/coupons') return admShell('coupons','<div class="a-top"><div><h1 class="a-h">Codes promo</h1><p class="a-sub">Crée des codes que tes clients saisissent au moment de commander.</p></div><div class="a-acts"><button class="btn sm" type="button" data-a="cp-new">'+ICA.plus+'Créer un code</button></div></div>'+couponsBlock());
  if(p==='/admin/soon') return admShell('settings',admSettings());
  if(p==='/admin/orders') return admShell('orders',admOrders());
  if(p==='/admin/settings') return admShell('settings',admSettings());
  if(p==='/admin/clients') return admShell('clients',admClients());
  if(p==='/admin/stats') return admShell('stats',admStats());
  return admShell('dash',admDash());
}

/* ---- Tableau de bord ---- */
function lowStock(){
  const l=SERIES.filter(s=>(+s.stock||0)<=2).sort((a,b)=>(+a.stock||0)-(+b.stock||0));
  return '<div class="ap"><h2>À réapprovisionner'+(l.length?' <span class="mono mut">'+l.length+'</span>':'')+'</h2>'
   +(l.length?'<div class="hc-list low-g">'+l.slice(0,9).map(s=>'<a class="hc-row low-r" href="#/admin/edit/'+esc(s.k)+'">'+serThumb(s)+'<div class="hc-tx"><b>'+esc(s.name)+'</b><small>'+((+s.stock||0)<=0?'Plus aucun exemplaire':'Plus que '+s.stock+' en stock')+'</small></div><span class="st '+((+s.stock||0)<=0?'cancelled':'returned')+'">'+((+s.stock||0)<=0?'Épuisé':'Stock bas')+'</span></a>').join('')+'</div>'+(l.length>9?'<a class="lnk" href="#/admin/products" style="display:inline-block;margin-top:10px">Voir les '+l.length+' produits</a>':'')
    :'<p class="a-empty">Tout est bien en stock.</p>')+'</div>';
}
function admDash(){
  const act=orders.filter(o=>!['cancelled','returned'].includes(o.status)), rev=act.reduce((a,o)=>a+o.total,0), nn=orders.filter(o=>o.status==='new').length;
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
  return '<div class="a-top"><div><h1 class="a-h">Tableau de bord</h1><p class="a-sub">Vue d\u2019ensemble de ta boutique.</p></div><div class="a-acts"><a class="btn sm" href="#/admin/new">'+ICA.plus+'Ajouter un produit</a><a class="btn ghost sm" href="#/admin/coupons">Code promo</a></div></div>'
   +'<div class="kpis"><div class="kpi hot"><span>Nouvelles commandes</span><b>'+nn+'</b></div><div class="kpi"><span>Commandes</span><b>'+orders.length+'</b></div><div class="kpi"><span>Chiffre d\u2019affaires</span><b>'+fmtA(rev)+'</b></div><div class="kpi"><span>Séries · volumes</span><b>'+SERIES.length+' · '+SUM_ORD+'</b></div></div>'
   +'<div class="ap"><h2>Chiffre d\u2019affaires \u00b7 14 jours</h2><div class="bars rev" id="revBars" role="img" aria-label="Chiffre d\u2019affaires par jour sur 14 jours : '+revDay.join(', ')+'">'+revBars+'</div></div>'
   +'<div class="cols2"><div class="ap"><h2>Top ventes</h2><div id="topProd">'+topHtml+'</div></div><div class="ap"><h2>Statuts des commandes</h2><div id="statDist">'+statHtml+'</div></div></div>'
   +lowStock()
   +'<div class="ap"><h2>Dernières commandes</h2>'+(orders.length?ordTable(orders.slice(0,5),false):'<p class="a-empty">Aucune commande pour le moment. Les commandes passées depuis la boutique apparaissent ici.</p>')+'</div>';
}

/* ---- Commandes ---- */
/* Lien WhatsApp vers le client. Nouvelle commande : message de confirmation prêt à envoyer. */
function waLink(o){
  const msg=o.status==='new'
   ?'Bonjour '+o.name+', merci pour votre commande '+o.id+' sur RayStore.\n\n'+(o.lines||[]).map(l=>'- '+(+l.qty||1)+' × '+l.title).join('\n')
    +'\n\nTotal à payer à la livraison : '+fmtA(o.total)+'\nLivraison '+(o.ship==='home'?'à domicile':'en point relais')+' : '+[o.com,o.wil].filter(Boolean).join(', ')
    +'\n\nPouvez-vous confirmer votre commande ? Répondez OUI pour confirmer.'
   :'Bonjour '+o.name+', concernant votre commande '+o.id;
  return 'https://wa.me/'+intl(o.phone)+'?text='+encodeURIComponent(msg);
}
/* Commandes confirmées sans colis : on peut créer leurs colis par lot. */
const canParcel=o=>o._srvId&&o.status==='confirmed'&&!o.tracking;
function ordTable(list,full){
  const pk=full&&list.some(canParcel); // place réservée au ✓ pour que les boutons restent alignés
  return '<div class="tw mc oc"><table class="t"><thead><tr><th>Réf.</th><th>Date</th><th>Client</th><th>Wilaya</th><th>Total</th><th>Statut</th><th><span class="sr">Actions</span></th></tr></thead><tbody>'
   +list.map(o=>'<tr><td>'+'<b class="mono">'+esc(o.id)+'</b></td><td data-l="Date">'+esc(fdate(o.date))+'</td><td data-l="Client">'+esc(o.name)+'<br><small class="mut">'+esc(o.phone)+'</small></td><td data-l="Wilaya">'+esc(o.wil)+'</td><td class="oc-tot"><b>'+fmtA(o.total)+'</b></td>'
    +'<td data-l="Statut">'+(full?'<select class="sel sm" data-a-status="'+esc(o.id)+'" aria-label="Statut de '+esc(o.id)+'">'+Object.keys(STAT).map(k=>'<option value="'+k+'"'+(o.status===k?' selected':'')+'>'+STAT[k]+'</option>').join('')+'</select>':'<span class="st '+esc(o.status)+'">'+esc(STAT[o.status]||o.status)+'</span>')+'</td>'
    +'<td><div class="acts">'+(full&&canParcel(o)?'<label class="btn soft sm ib o-pick" title="Sélectionner pour créer le colis"><input type="checkbox" data-a-osel="'+esc(o.id)+'"'+(AD.osel[o.id]?' checked':'')+' aria-label="Sélectionner '+esc(o.id)+' pour créer son colis"><span class="ic"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></label>':(pk?'<span class="o-pick-sp" aria-hidden="true"></span>':''))+'<button class="btn soft sm" type="button" data-a="odet" data-id="'+esc(o.id)+'">Détails</button>'
    +(full?'<a class="btn soft sm" href="'+esc(waLink(o))+'" target="_blank" rel="noopener" aria-label="'+(o.status==='new'?'Confirmer sur WhatsApp':'WhatsApp')+'"><span class="ic"><svg viewBox="0 0 24 24"><path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 7.7 19.4L3 21z"/></svg></span><span class="t-lbl">WhatsApp</span></a><button class="btn danger sm ib" type="button" data-a="odel" data-id="'+esc(o.id)+'" aria-label="Supprimer" title="Supprimer"><span class="ic">'+ICA.trash+'</span></button>':'')
    +'</div></td></tr>').join('')+'</tbody></table></div>';
}
function admOrders(){
  const list=AD.ost==='all'?orders:orders.filter(o=>o.status===AD.ost);
  if(CARR===null) ensureCarr().then(()=>{ if(route.path==='/admin/orders') render(); });
  const elig=orders.filter(canParcel), nSel=elig.filter(o=>AD.osel[o.id]).length;
  const cs=CARR?['anderson','yalidine','zr'].filter(c=>CARR[c]):[];
  const bulk=elig.length&&cs.length?'<div class="o-bulk"><p>'+(nSel?'<b>'+nSel+'</b> sélectionnée'+(nSel>1?'s':''):'<b>'+elig.length+'</b> commande'+(elig.length>1?'s confirmées':' confirmée')+' sans colis \u2014 sélectionne'+(elig.length>1?'-les':'-la')+' avec \u2713 pour créer '+(elig.length>1?'leurs colis':'son colis'))+'</p><div class="a-acts">'
   +'<button class="btn soft sm" type="button" data-a="o-selall">'+(nSel===elig.length?'Tout décocher':'Tout cocher')+'</button>'
   +(cs.length>1?'<select class="sel sm" id="o-bc" aria-label="Transporteur">'+cs.map(c=>'<option value="'+c+'">'+CARRN[c]+'</option>').join('')+'</select>':'')
   +(nSel?'<button class="btn sm" type="button" data-a="o-bulk">'+(nSel>1?'Créer les '+nSel+' colis':'Créer le colis')+'</button>':'')+'</div></div>':'';
  const tabs=[['all','Toutes']].concat(Object.keys(STAT).map(k=>[k,STAT[k]]));
  return '<div class="a-top"><div><h1 class="a-h">Commandes</h1><p class="a-sub">Suis et mets à jour l\u2019état de chaque commande.</p></div></div>'
   +'<div class="a-row"><div class="tabs" role="group" aria-label="Filtrer par statut">'+tabs.map(x=>'<button class="chip" type="button" data-a="ost" data-v="'+x[0]+'" aria-pressed="'+(AD.ost===x[0])+'">'+x[1]+' <span class="mono">'+(x[0]==='all'?orders.length:orders.filter(o=>o.status===x[0]).length)+'</span></button>').join('')+'</div><div class="a-acts"><button class="btn soft sm" type="button" data-a="o-sync">Actualiser les suivis</button><button class="btn soft sm" type="button" data-a="ocsv"'+(orders.length?'':' disabled')+'>Exporter en CSV</button></div></div>'
   +bulk+(list.length?ordTable(list,true):'<div class="empty"><h2>Aucune commande</h2><p>Les commandes envoyées depuis la boutique apparaissent ici.</p></div>');
}
function admClients(){
  if(PRIV===null) ensurePriv().then(()=>{ if(route.path==='/admin/clients') render(); });
  const g={};
  orders.forEach(o=>{ const k=pkey(o.phone); if(!k) return; const c=g[k]; if(!c||new Date(o.date)>new Date(c.last)) g[k]={phone:o.phone,name:o.name,last:o.date}; });
  const all=Object.keys(g).map(k=>Object.assign({k},g[k],custOf(g[k].phone)));
  const f=AD.cf||'all';
  const rows=(f==='risk'?all.filter(r=>risky(r)):f==='bl'?all.filter(r=>isBl(r.phone)):all).sort((a,b)=>new Date(b.last)-new Date(a.last));
  const can=PRIV&&!PRIV.err;
  const tabs=[['all','Tous',all.length],['risk','À risque',all.filter(r=>risky(r)).length],['bl','Bloqués',can?PRIV.blacklist.length:0]];
  const tr=rows.map(r=>{ const bl=isBl(r.phone);
    return '<tr><td><b>'+esc(r.name)+'</b><br><small class="mut">'+esc(r.phone)+'</small></td><td data-l="Commandes">'+r.n+'</td><td data-l="Livrées">'+r.ok+'</td><td data-l="Annulées / retournées">'+(r.bad?'<b style="color:#c0392b">'+r.bad+'</b>':'0')+'</td><td data-l="Dépensé">'+fmtA(r.spent)+'</td>'
     +'<td data-l="Statut">'+(bl?'<span class="st cancelled">Bloqué</span>':risky(r)?'<span class="st returned">À risque</span>':'<span class="st delivered">Fiable</span>')+'</td>'
     +'<td><div class="acts"><a class="btn soft sm" href="https://wa.me/'+intl(r.phone)+'" target="_blank" rel="noopener">WhatsApp</a>'+(can?'<button class="btn '+(bl?'soft':'danger')+' sm" type="button" data-a="'+(bl?'bl-del':'bl-add')+'" data-p="'+esc(r.phone)+'">'+(bl?'Débloquer':'Bloquer')+'</button>':'')+'</div></td></tr>'; }).join('');
  const blList=can&&PRIV.blacklist.length?'<div class="hc-list">'+PRIV.blacklist.map(b=>'<div class="hc-row"><div class="hc-tx"><b class="mono">'+esc(b.phone)+'</b><small>'+esc(b.reason||'Sans motif')+(b.at?' \u00b7 '+esc(fdate(b.at)):'')+'</small></div><button class="btn soft sm" type="button" data-a="bl-del" data-p="'+esc(b.phone)+'">Débloquer</button></div>').join('')+'</div>'
    :'<p class="a-empty">'+(PRIV===null?'Chargement…':PRIV.err?'Liste noire indisponible (serveur injoignable).':'Aucun numéro bloqué.')+'</p>';
  return '<div class="a-top"><div><h1 class="a-h">Clients</h1><p class="a-sub">Historique par numéro de téléphone. Un client est « à risque » après 2 commandes annulées ou retournées.</p></div></div>'
   +'<div class="a-row"><div class="tabs" role="group" aria-label="Filtrer les clients">'+tabs.map(x=>'<button class="chip" type="button" data-a="cf" data-v="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+' <span class="mono">'+x[2]+'</span></button>').join('')+'</div></div>'
   +(rows.length?'<div class="tw mc cc"><table class="t"><thead><tr><th>Client</th><th>Commandes</th><th>Livrées</th><th>Annulées / retournées</th><th>Dépensé</th><th>Statut</th><th><span class="sr">Actions</span></th></tr></thead><tbody>'+tr+'</tbody></table></div>':'<div class="empty"><h2>Aucun client ici</h2><p>Les clients apparaissent dès leur première commande.</p></div>')
   +'<div class="ap" style="margin-top:22px"><h2>Liste noire</h2><p class="a-sub" style="margin:0 0 14px">Les commandes passées avec ces numéros sont refusées sur le site.</p>'+blList
   +(can?'<form id="blf" class="bl-add" novalidate><input name="phone" inputmode="tel" placeholder="Numéro (ex : 0550123456)" aria-label="Numéro à bloquer" maxlength="20"><input name="reason" placeholder="Motif (facultatif)" aria-label="Motif" maxlength="200"><button class="btn sm" type="submit">Bloquer</button></form><p class="err" id="blf-e" role="alert" hidden></p>':'')+'</div>';
}
/* ---- Bénéfices et carte des wilayas ---- */
let REP=null, WMAP=null;
const costOf=k=>PRIV&&PRIV.costs&&PRIV.costs[k]!=null?PRIV.costs[k]:null;
function costSave(keys,v){
  const c=v===''?null:Math.max(0,Math.round(+v||0)), costs={}; [].concat(keys).forEach(k=>{ costs[k]=c; });
  return apiReq('/api/settings/private',{method:'PUT',auth:true,body:{costs}}).then(()=>{ if(PRIV&&PRIV.costs) Object.assign(PRIV.costs,costs); });
}
const marginTxt=s=>{ const c=costOf(s.k); return 'Vendu '+fmtA(s.price)+(c==null?'':' \u00b7 '+(s.price<c?'perte ':'marge ')+fmtA(Math.abs(s.price-c))); };
const mName=m=>{ const x=new Date(m+'-15T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}); return x[0].toUpperCase()+x.slice(1); };
const signA=n=>(n<0?'\u2212':'')+fmtA(Math.abs(n));
const plur=(n,w)=>n+' '+w+(n>1?'s':'');
function repLoad(){
  const m=AD.rm||'';
  return apiReq('/api/orders/report?m='+m,{auth:true,timeout:20000}).then(d=>{ if(m!==(AD.rm||'')) return; REP=d; repPaint(); })
    .catch(()=>{ const el=$('#rep'); if(el) el.innerHTML='<div class="empty"><h2>Chiffres indisponibles</h2><p>Le serveur ne répond pas. Recharge la page.</p></div>'; });
}
function repPaint(){ const el=$('#rep'); if(el) el.innerHTML=repHtml(); }
function admStats(){
  if(PRIV===null) ensurePriv().then(()=>{ if(route.path==='/admin/stats') render(); });
  if(!WMAP) fetch('/assets/wilayas.json').then(r=>r.json()).then(d=>{ WMAP=d; repPaint(); }).catch(()=>{});
  repLoad();
  return '<div class="a-top"><div><h1 class="a-h">Bénéfices et wilayas</h1><p class="a-sub">Seules les commandes livrées et retournées comptent.</p></div></div>'
   +'<div id="rep">'+repHtml()+'</div>'+costBlock();
}
function repHtml(){
  if(!REP) return '<p class="a-empty">Chargement…</p>';
  const T=REP.total, kpi=(l,v,s,hot)=>'<div class="kpi'+(hot?' hot':'')+'"><span>'+l+'</span><b>'+v+'</b><small>'+s+'</small></div>';
  const ms=REP.months.map(x=>x.m); if(AD.rm&&!ms.includes(AD.rm)) ms.push(AD.rm);
  const rt=(heads,rows)=>'<div class="rt-w"><table class="rt"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
  const ben=x=>x.unknown&&!x.cost&&!x.fees?'<span class="mut" title="Prix d\u2019achat manquant">?</span>':'<b'+(x.profit<0?' class="neg"':'')+'>'+signA(x.profit)+'</b>';
  const none='<p class="a-empty">Aucune commande livrée ou retournée sur cette période.</p>';
  return '<div class="a-row"><select class="sel sm" id="rm" aria-label="Période"><option value="">Toute la période</option>'+ms.map(m=>'<option value="'+m+'"'+(AD.rm===m?' selected':'')+'>'+mName(m)+'</option>').join('')+'</select></div>'
   +'<div class="kpis">'+kpi('Bénéfice',T.unknown&&!T.cost&&!T.fees?'?':signA(T.profit),T.pending?plur(T.pending,'commande')+' en cours, pas encore comptée'+(T.pending>1?'s':''):'Ventes \u2212 achats \u2212 retours',true)
    +kpi('Ventes livrées',fmtA(T.sales),plur(T.delivered,'commande')+', hors livraison')
    +kpi('Prix d\u2019achat',fmtA(T.cost),'Des articles livrés')
    +kpi('Retours',fmtA(T.fees),T.returned+' colis retourné'+(T.returned>1?'s':''))+'</div>'
   +(T.returned&&!REP.fee?'<p class="rep-warn">Les retours comptent pour 0\u00a0DA : indique les frais d\u2019un colis retourné en bas de la page.</p>':'')
   +wilBlock(rt)
   +'<div class="cols2"><div class="ap"><h2>Par mois</h2>'+(REP.months.length?rt(['Mois','Livrées','Retours','Bénéfice'],REP.months.map(x=>'<tr><td>'+mName(x.m)+'</td><td>'+x.delivered+'</td><td>'+x.returned+'</td><td>'+ben(x)+'</td></tr>'))+'<p class="hint">Selon la date de la commande.</p>':none)+'</div>'
   +'<div class="ap"><h2>Par produit</h2>'+(REP.products.length?rt(['Produit','Vendus','Retours','Bénéfice'],REP.products.map(x=>{ const s=SERIES.find(y=>y.k===x.k); return '<tr><td>'+esc(s?s.name:x.title||x.k)+'</td><td>'+x.delivered+'</td><td>'+x.returned+'</td><td>'+ben(x)+'</td></tr>'; })):none)+'</div></div>';
}
function wilBlock(rt){
  const ret=AD.wm==='ret', key=ret?'returned':'delivered', by={}; REP.wilayas.forEach(x=>{ by[x.w]=x; });
  const mx=Math.max(0,...REP.wilayas.filter(x=>x.w).map(x=>x[key]));
  const nm=w=>WILAYAS[w-1]?w+' - '+WILAYAS[w-1]:'Wilaya inconnue';
  const rate=x=>Math.round(x.returned/(x.delivered+x.returned)*100)+'\u00a0%';
  const say=w=>{ const x=by[w]; return nm(w)+' : '+(x?plur(x.delivered,'livrée')+', '+plur(x.returned,'retour')+' ('+rate(x)+')':'aucune commande'); };
  const fill=w=>{ const n=by[w]?by[w][key]:0; return n?'color-mix(in oklab,var(--wm1) '+(mx>1?Math.round((n-1)/(mx-1)*100):60)+'%,var(--wm0))':'var(--hi)'; };
  const pick=(id,cur,lab,l)=>'<select class="sel sm" id="'+id+'" aria-label="'+lab+'">'+l.map(x=>'<option value="'+x[0]+'"'+(cur===x[0]?' selected':'')+'>'+x[1]+'</option>').join('')+'</select>';
  const zone=AD.wz||'north', sel=AD.wsel;
  const rows=REP.wilayas.slice().sort((a,b)=>b[key]-a[key]||b.delivered-a.delivered);
  return '<div class="cols2 wil"><div class="ap"><h2>Carte des wilayas</h2><div class="wil-t">'+pick('wm',ret?'ret':'del','Chiffre affiché',[['del','Ventes'],['ret','Retours']])+pick('wz',zone,'Zone de la carte',[['north','Nord'],['all','Toute l\u2019Algérie']])+'</div>'
   +(WMAP?'<svg class="wmap'+(ret?' ret':'')+'" viewBox="'+WMAP[zone]+'" role="img" aria-label="Carte des '+(ret?'retours':'ventes')+' par wilaya, détail dans le tableau">'
      +Object.keys(WMAP.p).sort((a,b)=>(+a===sel)-(+b===sel)).map(w=>'<path data-a="wsel" data-w="'+w+'"'+(+w===sel?' class="on"':'')+' style="fill:'+fill(w)+'" d="'+WMAP.p[w]+'"><title>'+esc(say(w))+'</title></path>').join('')+'</svg>':'<p class="a-empty">Chargement de la carte…</p>')
   +'<p class="wil-i" aria-live="polite">'+(sel?esc(say(sel)):'Touche une wilaya pour voir ses chiffres.')+'</p>'
   +'<p class="wil-l'+(ret?' ret':'')+'"><i class="z"></i>0'+(mx?'<i class="g"></i>'+(mx>1?'1 à '+mx:'1')+' '+(ret?'retour':'livrée')+(mx>1?'s':''):'')+'</p></div>'
   +'<div class="ap"><h2>'+(ret?'Où tu as le plus de retours':'Où tu vends le plus')+'</h2>'+(rows.length?rt(['Wilaya','Livrées','Retours','Taux'],rows.map(x=>'<tr><td title="'+esc(nm(x.w))+'">'+esc(nm(x.w))+'</td><td>'+x.delivered+'</td><td>'+x.returned+'</td><td>'+rate(x)+'</td></tr>')):'<p class="a-empty">Aucune commande livrée ou retournée sur cette période.</p>')+'</div></div>';
}
/* Une case par groupe (même type, même prix de vente) : 70 produits = une dizaine de cases. */
function costGroups(){
  const g={}; SERIES.forEach(s=>{ const k=s.type+'-'+s.price; (g[k]=g[k]||{k,type:s.type,price:s.price,l:[]}).l.push(s); });
  return Object.values(g).sort((a,b)=>b.l.length-a.l.length||b.price-a.price);
}
/* Prix le plus fréquent du groupe : changer la case ne touche pas les produits réglés à part. */
function costMain(g){
  const n={}; g.l.forEach(s=>{ const c=costOf(s.k); if(c!=null) n[c]=(n[c]||0)+1; });
  const b=Object.keys(n).sort((x,y)=>n[y]-n[x])[0]; return b===undefined?null:+b;
}
function costTxt(g){
  const c=costMain(g), miss=g.l.filter(s=>costOf(s.k)==null).length, diff=g.l.filter(s=>costOf(s.k)!=null&&costOf(s.k)!==c).length;
  return plur(g.l.length,'produit')+(c==null?' \u00b7 à remplir':' \u00b7 '+(g.price<c?'perte ':'marge ')+fmtA(Math.abs(g.price-c))+(miss?' \u00b7 '+miss+' à remplir':'')+(diff?' \u00b7 '+diff+' à part':''));
}
/* Met à jour les cases sans tout redessiner : on garde la case en cours de saisie. */
function costSync(){
  const put=(el,v,txt)=>{ if(el!==document.activeElement) el.value=v==null?'':v; el.closest('.cost-r').querySelector('small').textContent=txt; };
  $$('[data-a-cost]').forEach(el=>{ const x=SERIES.find(y=>y.k===el.dataset.aCost); if(x) put(el,costOf(x.k),marginTxt(x)); });
  const gs=costGroups(); $$('[data-a-costg]').forEach(el=>{ const g=gs.find(y=>y.k===el.dataset.aCostg); if(g) put(el,costMain(g),costTxt(g)); });
}
function costBlock(){
  const top='<div class="ap"><h2>Prix d\u2019achat</h2>';
  if(PRIV===null) return top+'<p class="a-empty">Chargement…</p></div>';
  if(PRIV.err) return top+'<p class="a-empty">Indisponible (serveur injoignable). Recharge la page.</p></div>';
  const box=(at,v,ph,lab)=>'<label class="cost-i"><input '+at+' type="number" min="0" step="50" inputmode="numeric" value="'+(v==null?'':v)+'" placeholder="'+ph+'" aria-label="'+lab+' en DA"><span>DA</span></label>';
  const one=s=>'<div class="cost-r in">'+serThumb(s)+'<div class="hc-tx"><b>'+esc(s.name)+'</b><small>'+marginTxt(s)+'</small></div>'+box('data-a-cost="'+esc(s.k)+'"',costOf(s.k),'\u2014','Prix d\u2019achat de '+esc(s.name))+'</div>';
  return top+'<p class="a-sub" style="margin:0 0 14px">Une case par groupe de produits au même prix de vente. Ouvre un groupe si un produit t\u2019a coûté un prix différent.</p><div class="cost-g">'
   +'<div class="cost-c fee"><div class="cost-r"><div class="hc-tx"><b>Colis retourné</b><small>Frais du transporteur</small></div>'+box('id="rfee"',PRIV.return_fee,'0','Frais d\u2019un colis retourné')+'<span></span></div></div>'
   +costGroups().map(g=>{ const n=esc(I18N.fr['ty_'+g.type]||g.type)+' à '+fmtA(g.price);
     return '<div class="cost-c"><div class="cost-r"><div class="hc-tx"><b>'+n+'</b><small>'+costTxt(g)+'</small></div>'+box('data-a-costg="'+g.k+'"',costMain(g),'\u2014','Prix d\u2019achat : '+n)
      +'<button class="cost-o" type="button" data-a="cost-o" aria-expanded="false" aria-label="Voir les produits : '+n+'"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div>'
      +'<div class="cost-in" hidden>'+g.l.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr',{numeric:true})).map(one).join('')+'</div></div>'; }).join('')+'</div></div>';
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
    if(CARR.yalidine) bs.push('<button class="btn sm" type="button" data-a="px-create" data-id="'+esc(o._srvId)+'" data-c="yalidine">Créer le colis Yalidine</button>');
    if(CARR.zr) bs.push('<button class="btn sm" type="button" data-a="px-create" data-id="'+esc(o._srvId)+'" data-c="zr">Créer le colis ZR Express</button>');
    if(CARR.anderson) bs.push('<button class="btn sm" type="button" data-a="px-create" data-id="'+esc(o._srvId)+'" data-c="anderson">Créer le colis Anderson Delivery</button>');
    inner=bs.length?'<p class="om-hint">Pas encore de colis. Le transporteur reçoit l\u2019adresse, le téléphone et le montant à encaisser.</p><div class="om-create">'+bs.join('')+'</div>'
      :'<p class="a-empty">Aucun transporteur configuré — ajoute les clés API dans .env puis redéploie (voir Paramètres \u2192 Transporteurs).</p>';
  }
  if(PX&&PX.id===o._srvId&&PX.stops&&PX.stops.length){
    inner+='<div class="fld" style="margin-top:12px"><label for="px-stop">Point relais</label><select id="px-stop">'+PX.stops.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>').join('')+'</select></div>'
     +'<div class="a-acts" style="margin-top:8px"><button class="btn sm" type="button" data-a="px-go" data-id="'+esc(o._srvId)+'" data-c="'+esc(PX.c)+'">Valider le bureau</button></div>';
  }
  return '<section class="om-sec"><h3>Colis</h3>'+inner+'</section>';
}
function ordModal(o){
  amO=o._srvId||o.id;
  if(CARR===null&&o._srvId) ensureCarr().then(()=>{ if(amO===(o._srvId||o.id)&&!$('#am').hidden) ordModal(o); });
  if(PRIV===null) ensurePriv().then(()=>{ if(amO===(o._srvId||o.id)&&!$('#am').hidden) ordModal(o); });
  const cu=custOf(o.phone), bl=isBl(o.phone), pl=(n,w)=>n+' '+w+(n>1?'s':'');
  const svg=p=>'<span class="ic"><svg viewBox="0 0 24 24">'+p+'</svg></span>';
  const wa=esc(waLink(o));
  const bar='<div class="om-bar">'
   +'<a class="btn soft sm" href="'+wa+'" target="_blank" rel="noopener">'+svg('<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 7.7 19.4L3 21z"/>')+(o.status==='new'?'Confirmer':'WhatsApp')+'</a>'
   +'<a class="btn soft sm" href="tel:'+esc(o.phone)+'">'+svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>')+'Appeler</a>'
   +(o._srvId?'<button class="btn soft sm" type="button" data-a="o-edit">'+svg('<path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/>')+'Modifier</button>':'')
   +'<button class="btn soft sm" type="button" data-a="o-print"'+(o.carrier&&o.tracking?' title="Ouvre le bon '+esc(CARRN[o.carrier]||'')+'"':'')+'>'+svg('<path d="M7 9V3h10v6M7 18H4v-7h16v7h-3M7 14h10v7H7z"/>')+'Imprimer'+'</button></div>';
  const head='<div class="om-head"><div><h2 class="am-h">'+esc(o.id)+'</h2><p class="om-sub">Commande du '+esc(fdate(o.date))+'</p></div>'
   +'<button class="om-x" type="button" data-a="am-x" aria-label="Fermer">'+svg('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></div>'
   +'<div class="om-st"><label for="om-st">Statut</label><select id="om-st" class="sel sm" data-a-status="'+esc(o.id)+'">'+Object.keys(STAT).map(k=>'<option value="'+k+'"'+(o.status===k?' selected':'')+'>'+STAT[k]+'</option>').join('')+'</select></div>';
  const where=[o.addr,o.com].filter(Boolean).filter((v,k,a)=>a.indexOf(v)===k).join(', ');
  const client='<section class="om-sec"><h3>Client</h3>'
   +'<p class="om-name">'+esc(o.name)+' <a class="om-tel" href="tel:'+esc(o.phone)+'">'+esc(o.phone)+'</a></p>'
   +'<p class="om-line">'+esc(where?where+' \u00b7 ':'')+esc(o.wil)+'</p>'
   +'<p class="om-line">'+esc(o.ship==='home'?'Livraison à domicile':'Retrait en point relais')+'</p>'
   +(o.notes?'<p class="om-msg">\u201c'+esc(o.notes)+'\u201d</p>':'')
   +'<div class="om-hist'+(bl||risky(cu)?' warn':'')+'"><span>'+(bl?'<b>Bloqué</b> \u00b7 ':(risky(cu)?'<b>À risque</b> \u00b7 ':''))+pl(cu.n,'commande')+' \u00b7 '+pl(cu.ok,'livrée')+' \u00b7 '+cu.bad+' retour'+(cu.bad>1?'s':'')+'</span>'
   +(PRIV&&!PRIV.err?'<button class="om-link'+(bl?'':' danger')+'" type="button" data-a="'+(bl?'bl-del':'bl-add')+'" data-p="'+esc(o.phone)+'">'+(bl?'Débloquer':'Bloquer')+'</button>':'')+'</div></section>';
  const thumb=l=>{ const it=byId(l.id); return it?itemCover(it,true,300):(l.img||l.style?cover({title:l.short||l.title,vol:l.img?null:l.vol,style:l.style,a:l.a,b:l.b,author:l.author,img:l.img}):''); };
  const items='<section class="om-sec"><h3>Articles</h3><div class="om-lines">'
   +o.lines.map(l=>'<div class="om-ln"><span class="om-th">'+thumb(l)+'</span><span class="om-t">'+esc(l.title)+'<small>'+l.qty+' × '+fmtA(l.price)+'</small></span><b>'+fmtA(l.price*l.qty)+'</b></div>').join('')
   +(o.disc?'<div class="om-sum"><span>Code '+esc(o.promo||'promo')+'</span><b>-'+fmtA(o.disc)+'</b></div>':'')
   +'<div class="om-sum"><span>Livraison</span><b>'+fmtA(o.shipCost)+'</b></div>'
   +'<div class="om-sum om-tot"><span>Total à encaisser</span><b>'+fmtA(o.total)+'</b></div></div></section>';
  const note=o._srvId?'<section class="om-sec"><h3><label for="o-note">Note interne</label></h3><div class="fld" style="margin:0"><textarea id="o-note" rows="2" maxlength="2000" placeholder="Ex : rappeler à 18h, veut aussi le tome 2…">'+esc(o.note||'')+'</textarea></div><div class="om-note-act"><span class="mut">Visible seulement par toi</span><button class="btn soft sm" type="button" data-a="o-note">Enregistrer</button></div></section>':'';
  amOpen(head+bar+client+items+parcelBlock(o)+note);
}
function ordEdit(o){
  const w=parseInt(o.wil,10)||'';
  amOpen('<form id="oef" novalidate><h2 class="am-h">Modifier la commande '+esc(o.id)+'</h2>'
   +'<div class="fgrid">'+fld('oe-name','Nom','<input id="oe-name" name="name" maxlength="120" value="'+esc(o.name)+'">')+fld('oe-phone','Téléphone','<input id="oe-phone" name="phone" inputmode="tel" maxlength="40" value="'+esc(o.phone)+'">')
   +fld('oe-wil','Wilaya','<select id="oe-wil" name="wil">'+wilOpts(w)+'</select>')+fld('oe-com','Commune','<input id="oe-com" name="com" maxlength="120" value="'+esc(o.com||'')+'">')+'</div>'
   +fld('oe-addr','Adresse','<input id="oe-addr" name="addr" maxlength="300" value="'+esc(o.addr||'')+'">')
   +fld('oe-ship','Livraison','<select id="oe-ship" name="ship"><option value="home"'+(o.ship==='home'?' selected':'')+'>À domicile</option><option value="stopdesk"'+(o.ship!=='home'?' selected':'')+'>Point relais</option></select>','Changer la wilaya ou le mode recalcule les frais avec le tarif du transporteur.')
   +'<fieldset class="oe-q"><legend>Quantités <small class="mut">(0 = retirer l\u2019article, le stock est ajusté)</small></legend>'+o.lines.map((l,i)=>'<label><span>'+esc(l.title)+'</span><input type="number" name="q'+i+'" min="0" max="999" value="'+(+l.qty||1)+'" aria-label="Quantité : '+esc(l.title)+'"></label>').join('')+'</fieldset>'
   +'<p class="err" id="oe-e" role="alert" hidden></p><div class="am-act"><button class="btn ghost sm" type="button" data-a="o-back">Annuler</button><button class="btn sm" type="submit">Enregistrer</button></div></form>');
}
function ordApply(o,d){
  Object.assign(o,{name:d.name,phone:d.phone,wil:d.wilaya,com:d.com||'',addr:d.addr||'',ship:d.ship_method,shipCost:+d.ship_cost||0,sub:+d.sub_total||0,disc:+d.discount||0,total:+d.total||0,note:d.admin_note||''});
  if(Array.isArray(d.lines)) o.lines=d.lines;
  saveOrders();
}
async function saveOrdEdit(fm){
  const o=curOrd(); if(!o||!o._srvId) return;
  const g=n=>String(fm.elements.namedItem(n).value).trim(), err=$('#oe-e');
  const w=g('wil');
  if(g('name').length<2||g('phone').replace(/\D/g,'').length<9||!w){ err.textContent='Nom, téléphone et wilaya sont obligatoires.'; err.hidden=false; return; }
  const qty=o.lines.map((l,i)=>Math.max(0,parseInt(g('q'+i),10)||0));
  if(!qty.some(q=>q>0)){ err.textContent='Il faut au moins un article. Pour tout retirer, annule la commande.'; err.hidden=false; return; }
  const bt=fm.querySelector('[type=submit]'); bt.disabled=true;
  try{
    const d=await apiReq('/api/orders/'+encodeURIComponent(o._srvId),{method:'PATCH',auth:true,timeout:15000,body:{name:g('name'),phone:g('phone'),wilaya:wilName(w),com:g('com'),addr:g('addr'),ship_method:g('ship'),qty}});
    ordApply(o,d); render(); ordModal(o); toast('Commande modifiée'); refreshStock(false);
  }catch(x){ bt.disabled=false; err.textContent=(x&&x.body&&x.body.error)||'Modification impossible (serveur injoignable).'; err.hidden=false; }
}
function printSlip(o){
  const w=window.open('','_blank','width=760,height=900');
  if(!w){ toast('Autorise les fenêtres pop-up pour imprimer'); return; }
  const P=n=>esc(fmtA(n));
  w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Bon '+esc(o.id)+'</title><style>body{font:14px/1.5 system-ui,sans-serif;margin:36px;color:#111}header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #111;padding-bottom:12px}h1{font-size:24px;margin:0}h2{font-size:13px;margin:22px 0 6px;text-transform:uppercase;letter-spacing:.06em}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{padding:8px 4px;border-bottom:1px solid #ddd;text-align:left}th:not(:first-child),td:not(:first-child){text-align:right}.tot td{border:0;padding:3px 4px}.big td{font-size:18px;font-weight:700;border-top:2px solid #111;padding-top:8px}.m{color:#555}footer{margin-top:28px;text-align:center;color:#555}</style></head><body>'
   +'<header><div><h1>'+esc(STORE.name)+'</h1><div class="m">Bon de commande</div></div><div style="text-align:right"><b>'+esc(o.id)+'</b><div class="m">'+esc(fdate(o.date))+'</div></div></header>'
   +'<h2>Client</h2><div><b>'+esc(o.name)+'</b> \u00b7 '+esc(o.phone)+'</div><div>'+esc(o.wil)+(o.com?' \u00b7 '+esc(o.com):'')+'</div><div>'+esc(o.addr||'')+'</div><div class="m">Livraison '+(o.ship==='home'?'à domicile':'en point relais')+'</div>'
   +'<h2>Articles</h2><table><thead><tr><th>Article</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead><tbody>'+o.lines.map(l=>'<tr><td>'+esc(l.title)+'</td><td>'+(+l.qty||1)+'</td><td>'+P(l.price)+'</td><td>'+P(l.price*l.qty)+'</td></tr>').join('')+'</tbody></table>'
   +'<table class="tot" style="width:50%;margin-left:50%"><tr><td>Sous-total</td><td>'+P(o.sub||o.lines.reduce((a,l)=>a+l.price*l.qty,0))+'</td></tr>'+(o.disc?'<tr><td>Code '+esc(o.promo||'')+'</td><td>-'+P(o.disc)+'</td></tr>':'')+'<tr><td>Livraison</td><td>'+P(o.shipCost)+'</td></tr><tr class="big"><td>À payer</td><td>'+P(o.total)+'</td></tr></table>'
   +'<footer>Paiement à la livraison \u00b7 Merci pour ta commande !</footer></body></html>');
  w.document.close(); w.focus(); setTimeout(()=>w.print(),300);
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
   return l.map(s=>'<tr><td>'+serThumb(s)+'</td><td class="pn"><b>'+esc(s.name)+'</b><br><small class="mut">'+(s.used?'Occasion \u00b7 ':'')+esc(s.author||'—')+'</small></td><td data-l="Type">'+esc(I18N.fr['ty_'+s.type])+'</td><td data-l="Langue">'+esc(I18N.fr['lang_'+s.lang]||'—')+'</td>'
    +'<td data-l="Prix">'+(s.old?'<s>'+fmtA(s.old)+'</s><br>':'')+'<b>'+fmtA(s.price)+'</b></td><td data-l="Volumes">'+(isGood(s.type)?'—':s.vols.length+' <small class="mut">('+esc(volsTxt(s.vols))+')</small>')+'</td>'
    +'<td data-l="Stock">'+(s.stock>0?'<b>'+s.stock+'</b>':'<span class="st" style="color:#c0392b">Épuisé</span>')+'</td>'
    +'<td class="pf"><button class="rb s fv" type="button" data-a="feat" data-k="'+esc(s.k)+'" aria-pressed="'+(!!s.feat)+'" aria-label="Mettre en avant : '+esc(s.name)+'">'+ICA.star+'</button></td>'
    +'<td class="pa"><div class="acts"><a class="btn soft sm" href="#/admin/edit/'+esc(s.k)+'">Modifier</a><button class="btn soft sm ib" type="button" data-a="dup" data-k="'+esc(s.k)+'" aria-label="Dupliquer" title="Dupliquer"><span class="ic">'+ICA.copy+'</span></button><button class="btn danger sm ib" type="button" data-a="del" data-k="'+esc(s.k)+'" aria-label="Supprimer" title="Supprimer"><span class="ic">'+ICA.trash+'</span></button></div></td></tr>').join('');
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
  if(PRIV===null) ensurePriv().then(()=>{ const el=$('#sf-cost'), c=el&&costOf($('#sf').dataset.k); if(c!=null) el.defaultValue=c; });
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
    +fld('sf-cost','Prix d\u2019achat (DA)','<input id="sf-cost" name="cost" type="number" min="0" step="50" inputmode="numeric" value="'+(costOf(s.k)==null?'':costOf(s.k))+'">','Facultatif, visible par toi seul. Sert à calculer ton bénéfice'+(gd?'.':', par volume.'))
    +fld('sf-stock','Quantité en stock <span class="req">*</span>','<input id="sf-stock" name="stock" type="number" min="0" step="1" inputmode="numeric" value="'+(s.stock!=null?s.stock:10)+'">','0 = produit épuisé (bouton d\u2019ajout au panier grisé).')
    +fld('sf-used','État','<select id="sf-used" name="used"><option value="">Neuf</option><option value="1"'+(s.used?' selected':'')+'>Occasion</option></select>','« Occasion » s\u2019affiche sur la photo et dans la commande.')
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
  const data={name,desc:g('desc'),short:g('short'),author:g('author'),type,lang:gd?'':g('lang'),label:gd?'':g('label'),genres:gd?[]:genres,used:g('used')==='1',price,old,stock,vols,style:g('style')||type,a:g('ca'),b:g('cb'),feat:!!fm.elements.namedItem('feat').checked,img:g('img'),art:gd?'':g('art')};
  const stIn=fm.elements.namedItem('stock'), stockEdited=stIn.value!==stIn.defaultValue;
  if(key){ if(!stockEdited) delete data.stock; const s=SERIES.find(x=>x.k===key); if(s) Object.assign(s,data); }
  else{
    let k; do{ k=(name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8)||'s')+Math.random().toString(36).slice(2,5); }while(SERIES.some(x=>x.k===k));
    SERIES.unshift(Object.assign({k},data));
  }
  SERIES.forEach(normSeries);
  const target=key?SERIES.find(x=>x.k===key):SERIES[0];
  const cIn=fm.elements.namedItem('cost'), costNew=cIn.value!==cIn.defaultValue?cIn.value:null;
  if(persist()){ rebuild(); toast(key?'Produit modifié':'Produit ajouté'); go('/admin/products'); }
  if(target) (key?pushSeries(target,stockEdited):pushNewSeries(target)).then(()=>costNew===null?0:costSave(target.k,costNew)).catch(syncFail);
}

function couponsBlock(){
  if(PRIV===null) ensurePriv().then(()=>{ if(route.path==='/admin/coupons') render(); });
  const l=PRIV&&!PRIV.err?PRIV.coupons:[];
  const body=PRIV===null?'<p class="a-empty">Chargement…</p>':PRIV.err?'<p class="a-empty">Codes promo indisponibles (serveur injoignable).</p>'
    :(l.length?'<div class="hc-list">'+l.map((c,i)=>'<div class="hc-row"><div class="hc-tx"><b class="mono">'+esc(c.code)+'</b><small>'+(c.type==='pct'?'-'+c.value+'\u00a0%':'-'+fmtA(c.value))+(c.min?' \u00b7 dès '+fmtA(c.min):'')+' \u00b7 utilisé '+(c.uses||0)+(c.max?' / '+c.max:'')+' fois</small></div><label class="hc-on"><input type="checkbox" data-a="cp-tog" data-i="'+i+'"'+(c.on?' checked':'')+'> Actif</label><button class="btn soft sm" type="button" data-a="cp-edit" data-i="'+i+'">Modifier</button><button class="btn ghost sm" type="button" data-a="cp-del" data-i="'+i+'">Supprimer</button></div>').join('')+'</div>':'<p class="a-empty">Aucun code promo pour l\u2019instant.</p>')
;
  return '<div class="ap"><h2>Tes codes</h2><p class="a-sub" style="margin:0 0 14px">Le client saisit le code au moment de commander. La réduction porte sur les articles, pas sur la livraison.</p>'+body+'</div>';
}
function cpForm(i){
  const c=i>=0?PRIV.coupons[i]:{code:'',type:'pct',value:10,min:0,max:0,on:true};
  amOpen('<form id="cpf" data-i="'+i+'" novalidate><h2 class="am-h">'+(i>=0?'Modifier le code':'Nouveau code promo')+'</h2>'
   +fld('cp-code','Code','<input id="cp-code" name="code" maxlength="30" autocapitalize="characters" spellcheck="false" value="'+esc(c.code)+'" placeholder="RAY10">','Lettres et chiffres, sans espace.')
   +'<div class="fgrid">'+fld('cp-type','Type','<select id="cp-type" name="type"><option value="pct"'+(c.type==='pct'?' selected':'')+'>Pourcentage (%)</option><option value="amt"'+(c.type==='amt'?' selected':'')+'>Montant fixe (DA)</option></select>')
   +fld('cp-val','Valeur','<input id="cp-val" name="value" type="number" min="1" step="1" value="'+(+c.value||'')+'">')
   +fld('cp-min','Achat minimum (DA)','<input id="cp-min" name="min" type="number" min="0" step="100" value="'+(+c.min||0)+'">','0 = aucun minimum.')
   +fld('cp-max','Utilisations max','<input id="cp-max" name="max" type="number" min="0" step="1" value="'+(+c.max||0)+'">','0 = illimité.')+'</div>'
   +'<label class="hc-on" style="margin:4px 0 14px"><input type="checkbox" name="on"'+(c.on?' checked':'')+'> Code actif</label>'
   +'<p class="err" id="cp-e" role="alert" hidden></p><div class="am-act"><button class="btn ghost sm" type="button" data-a="am-x">Annuler</button><button class="btn sm" type="submit">Enregistrer</button></div></form>');
}
function saveCoupon(fm){
  const g=n=>String(fm.elements.namedItem(n).value).trim(), err=$('#cp-e'), i=+fm.dataset.i;
  const code=g('code').toUpperCase().replace(/\s+/g,''), type=g('type'), value=Math.round(+g('value')||0);
  const bad=!/^[A-Z0-9_-]{3,30}$/.test(code)?'Le code doit faire 3 à 30 lettres ou chiffres.':value<=0?'La valeur doit être supérieure à 0.':type==='pct'&&value>90?'90 % maximum.':PRIV.coupons.some((c,j)=>c.code===code&&j!==i)?'Ce code existe déjà.':'';
  if(bad){ err.textContent=bad; err.hidden=false; return; }
  const o={code,type,value,min:Math.max(0,Math.round(+g('min')||0)),max:Math.max(0,Math.round(+g('max')||0)),uses:i>=0?(PRIV.coupons[i].uses||0):0,on:fm.elements.namedItem('on').checked};
  const l=PRIV.coupons.slice(); if(i>=0) l[i]=o; else l.push(o);
  amClose(); privSet('coupons',l,'Code promo enregistré');
}

/* ---- Sections d'accueil ---- */
function homeSecRows(){
  const R=[['manga','Nouveaux mangas'],['manhwa','Nouveaux manhwas'],['novel','Nouveaux novels'],['goods','Nouveaux goodies']];
  return R.map(r=>'<div class="sw-row" style="padding:14px 0;border-bottom:1px solid var(--line)"><div><h3>'+r[1]+'</h3><p>'+(HOMESEC[r[0]]?'Affichée sur l\u2019accueil':'Masquée')+'</p></div><button class="sw" type="button" role="switch" data-a="homesec" data-k="'+r[0]+'" aria-checked="'+(!!HOMESEC[r[0]])+'" aria-label="'+r[1]+'"></button></div>').join('');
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
function feesInfo(){
  if(PRIV===null) ensurePriv().then(()=>{ if(route.path==='/admin/settings') render(); });
  const at=PRIV&&PRIV.fees_at;
  return '<div class="fees-i"><p><b>Tarifs de livraison : '+(SHIP_FEES?'ceux d\u2019Anderson Delivery':'grille par zones (transporteur injoignable)')+'</b><br><small class="mut">'+(at?'Synchronisés le '+esc(fdate(new Date(at).toISOString()))+', mis à jour tout seuls toutes les 12 h. ':'')+'Les tarifs de secours ci-dessous ne servent que si le transporteur ne répond pas.</small></p><button class="btn soft sm" type="button" data-a="fees-sync">Actualiser maintenant</button></div>';
}
function admSettings(){
  const hcRows=HEROCATS.length?HEROCATS.map((c,i)=>'<div class="hc-row"><span class="hc-th">'+(c.img?'<img src="'+esc(cImg(c.img,120))+'" alt="">':'')+'</span>'
    +'<div class="hc-tx"><b>'+esc(c.fr)+'</b><small>'+(c.type?esc(I18N.fr['ty_'+c.type]||c.type):'Tout le catalogue')+'</small></div>'
    +'<label class="hc-on"><input type="checkbox" data-a="hc-tog" data-i="'+i+'"'+(c.on?' checked':'')+'> Afficher</label>'
    +'<button class="btn soft sm" type="button" data-a="hc-edit" data-i="'+i+'">Modifier</button>'
    +'<button class="btn ghost sm" type="button" data-a="hc-del" data-i="'+i+'">Supprimer</button></div>').join(''):'<p class="a-empty">Aucune catégorie pour l\u2019instant.</p>';
  const ciRows=presentTypes().map(x=>'<div class="hc-row"><span class="hc-th">'+(x.img?'<img src="'+esc(cImg(x.img,120))+'" alt="">':'')+'</span>'
    +'<div class="hc-tx"><b>'+esc(I18N.fr['ty_'+x.ty]||x.ty)+'</b><small>'+(CATIMG[x.ty]?'Image choisie':'Automatique (1re couverture)')+'</small></div>'
    +'<button class="btn soft sm" type="button" data-a="ci-edit" data-k="'+x.ty+'">Changer l\u2019image</button></div>').join('')||'<p class="a-empty">Aucun produit pour l\u2019instant.</p>';
  return '<div class="a-top"><div><h1 class="a-h">Paramètres</h1><p class="a-sub">Page d\u2019accueil, boutique, livraison et sécurité.</p></div></div><div class="set-grid">'
   +'<div class="set-duo set-duo-home">'
   +'<div class="ap"><h2>Rangées de l\u2019accueil</h2><p class="a-sub" style="margin:0 0 6px">Choisis les rangées affichées sur la page d\u2019accueil.</p>'+homeSecRows()+'</div>'
   +'<div class="ap"><h2>Images des catégories</h2><p class="a-sub" style="margin:0 0 16px">L\u2019image du rond de chaque tuile « Acheter par catégorie ».</p><div class="hc-list">'+ciRows+'</div></div>'
   +'<div class="ap" style="grid-column:1/-1"><h2>Catégories du hero</h2><p class="a-sub" style="margin:0 0 16px">Crée des catégories avec leur image : celles cochées « Afficher » apparaissent sous le bouton du hero (6 au maximum). Un clic ouvre le catalogue filtré sur la catégorie liée.</p>'
   +'<div class="hc-list">'+hcRows+'</div><button class="btn" type="button" data-a="hc-new" style="margin-top:14px"'+(HEROCATS.length>=12?' disabled':'')+'>Ajouter une catégorie</button></div>'
    +'</div>'
   +'<div class="set-duo">'
   +'<form class="ap" id="stf" novalidate><h2>Boutique et livraison</h2>'
   +fld('st-name','Nom de la boutique','<input id="st-name" name="sname" value="'+esc(STORE.name)+'">')
   +fld('st-wa','Numéro WhatsApp','<input id="st-wa" name="swa" inputmode="numeric" value="'+esc(STORE.whatsapp)+'">','Format international sans « + » (ex : 213550000000). Reçoit les commandes.')
    +fld('st-ig','Lien Instagram','<input id="st-ig" name="sig" type="url" value="'+esc(STORE.instagram)+'">')
   +feesInfo()
   +'<div class="fgrid">'+fld('st-home','Domicile – tarif de secours (DA)','<input id="st-home" name="shome" type="number" min="0" step="50" value="'+SHIP.home+'">')+fld('st-desk','Point relais – tarif de secours (DA)','<input id="st-desk" name="sdesk" type="number" min="0" step="50" value="'+SHIP.stopdesk+'">')+'</div>'
   +'<p class="err" id="stf-e" role="alert" hidden></p><button class="btn" type="submit">Enregistrer</button></form>'
   +'<div class="ap"><h2>Transporteurs (colis)</h2><p class="a-sub" style="margin:0 0 6px">Yalidine, ZR Express et Anderson Delivery : crée les colis et suis-les depuis la fiche d\u2019une commande. Les clés API se mettent dans le fichier .env du serveur, jamais ici.</p>'+carrRows()+'</div>'
   +'</div>'
   +'<div class="set-duo">'
   +'<form class="ap" id="pwf" novalidate><h2>Mot de passe admin</h2>'
   +fld('pw-c','Mot de passe actuel','<input id="pw-c" name="cp" type="password" autocomplete="current-password">')
   +fld('pw-n','Nouveau mot de passe','<input id="pw-n" name="np" type="password" autocomplete="new-password">','8 caractères minimum.')
   +fld('pw-n2','Confirmer','<input id="pw-n2" name="np2" type="password" autocomplete="new-password">')
   +'<p class="err" id="pwf-e" role="alert" hidden></p><button class="btn" type="submit">Changer le mot de passe</button><p class="hint" style="margin-top:12px">Le mot de passe est vérifié par le serveur : le nouveau sert tout de suite sur tous tes appareils.</p></form>'
   +'<div class="ap"><h2>Sauvegarde</h2><p class="a-sub" style="margin:0 0 16px">Télécharge une copie du catalogue pour la garder, ou remets une copie enregistrée.</p><div class="a-acts"><button class="btn soft" type="button" data-a="export">Exporter (JSON)</button><label class="btn soft" for="imp">Importer</label><input class="sr" id="imp" type="file" accept="application/json,.json" data-a-import></div></div>'
   +'</div></div>';
}
function carrRows(){
  if(CARR===null){ ensureCarr().then(()=>{ if(route.path==='/admin/settings') render(); }); return '<p class="a-empty">Chargement…</p>'; }
  const row=(key,name,hint)=>'<div class="carr-row"><div><b>'+name+'</b><p class="hint" style="margin:3px 0 0">'+hint+'</p></div>'
    +'<div class="a-acts"><b class="car-st '+(CARR[key]?'mv-up':'mut')+'">'+(CARR[key]?'Configuré':'Non configuré')+'</b>'
    +'<button class="btn soft sm" type="button" data-a="carr-test" data-c="'+key+'"'+(CARR[key]?'':' disabled')+'>Tester la connexion</button></div></div>';
  return row('yalidine','Yalidine','Clés YALIDINE_API_ID et YALIDINE_API_TOKEN dans .env du serveur.')
    +row('zr','ZR Express','Clés ZREXPRESS_API_KEY et ZREXPRESS_TENANT_ID dans .env du serveur.')
    +row('anderson','Anderson Delivery','Clé ANDERSON_API_TOKEN dans .env du serveur (plateforme Ecotrack).');
}
function saveSettings(fm){
  const g=n=>String(fm.elements.namedItem(n).value).trim(), e=$('#stf-e');
  const wa=g('swa').replace(/\D/g,''), home=parseInt(g('shome'),10), desk=parseInt(g('sdesk'),10);
  let m='';
  if(g('sname').length<2) m='Le nom de la boutique est obligatoire.';
  else if(wa.length<9||wa.length>15) m='Numéro WhatsApp invalide (9 à 15 chiffres, sans « + »).';
  else if(g('sig')&&!/^https?:\/\//i.test(g('sig'))) m='Le lien Instagram doit commencer par https://';
  else if(!(home>=0)||!(desk>=0)) m='Les tarifs de livraison doivent être des nombres.';
  if(m){ e.textContent=m; e.hidden=false; return; }
  e.hidden=true;
  STORE.name=g('sname'); STORE.whatsapp=wa; STORE.instagram=g('sig'); SHIP.home=home; SHIP.stopdesk=desk;
  ordSynced=false;
  if(persist()){ applyLang(); renderFoot(); render(); toast('Paramètres enregistrés'); pushSettings({store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk}}).catch(syncFail); }
}
function hcForm(i){
  const c=i>=0?HEROCATS[i]:{fr:'',ar:'',type:'',img:'',on:true};
  amOpen('<form id="hcf" data-i="'+i+'" novalidate><h2 class="am-h">'+(i>=0?'Modifier la catégorie':'Nouvelle catégorie')+'</h2>'
   +fld('hc-fr','Nom (français)','<input id="hc-fr" name="fr" maxlength="40" value="'+esc(c.fr)+'" autocomplete="off" aria-describedby="hc-e"><p class="err" id="hc-e" role="alert" hidden>Le nom est obligatoire.</p>')
   +fld('hc-ar','Nom (arabe, facultatif)','<input id="hc-ar" name="ar" maxlength="40" dir="rtl" value="'+esc(c.ar)+'" autocomplete="off">')
   +fld('hc-ty','Ouvre la catégorie','<select id="hc-ty" name="type"><option value="">Tout le catalogue</option>'+TYPES.map(k=>'<option value="'+k+'"'+(c.type===k?' selected':'')+'>'+esc(I18N.fr['ty_'+k])+'</option>').join('')+'</select>','Les produits de cette catégorie s\u2019afficheront au clic.')
   +imgField('img','Image','Carrée de préférence : elle s\u2019affiche dans un rond.',c.img||'')
   +'<label class="hc-on" style="margin:4px 0 14px"><input type="checkbox" name="on"'+(c.on?' checked':'')+'> Afficher dans le hero</label>'
   +'<div class="am-act"><button class="btn ghost sm" type="button" data-a="am-x">Annuler</button><button class="btn sm" type="submit">Enregistrer</button></div></form>');
}
function ciForm(ty){
  amOpen('<form id="cif" data-k="'+ty+'" novalidate><h2 class="am-h">Image : '+esc(I18N.fr['ty_'+ty]||ty)+'</h2>'
   +imgField('img','Image du rond','Carrée de préférence. Retire l\u2019image pour revenir à la 1re couverture automatiquement.',CATIMG[ty]||'')
   +ciPicker(ty)
   +'<div class="am-act"><button class="btn ghost sm" type="button" data-a="am-x">Annuler</button><button class="btn sm" type="submit">Enregistrer</button></div></form>');
}
/* Grille des produits du site (ceux de la catégorie d'abord) : un clic prend leur photo. */
function ciPicker(ty){
  const l=SERIES.filter(x=>x.img).sort((a,b)=>(b.type===ty)-(a.type===ty));
  if(!l.length) return '';
  return '<div class="fld"><span class="lbl-t">… ou choisis un produit du site</span><div class="ci-pick">'
   +l.map(x=>'<button type="button" data-a="ci-pick" data-u="'+esc(x.img)+'" title="'+esc(x.name)+'" aria-label="'+esc(x.name)+'"><img src="'+esc(cImg(x.img,160))+'" alt="" loading="lazy"></button>').join('')+'</div></div>';
}
function saveCatImg(fm){
  const v=String(fm.elements.namedItem('img').value).trim(), ty=fm.dataset.k;
  if(v&&!/^(https?:\/\/|\/)/i.test(v)){ toast('Image non enregistrée : téléverse-la à nouveau ou colle un lien https://'); return; }
  if(v) CATIMG[ty]=v; else delete CATIMG[ty];
  persist(); amClose(); render(); toast('Image enregistrée');
  pushSettings({catimg:CATIMG}).catch(syncFail);
}
function pushHeroCats(){ return pushSettings({herocats:HEROCATS}); }
function saveHeroCat(fm){
  const g=n=>String(fm.elements.namedItem(n).value).trim(), fr=g('fr');
  if(fr.length<2){ $('#hc-e').hidden=false; fm.elements.namedItem('fr').focus(); return; }
  const o={fr,ar:g('ar'),type:g('type'),img:g('img'),on:fm.elements.namedItem('on').checked}, i=+fm.dataset.i;
  if(i>=0) HEROCATS[i]=o; else HEROCATS.push(o);
  persist(); amClose(); render(); toast('Catégorie enregistrée');
  pushHeroCats().catch(syncFail);
}
/* Bon du transporteur (PDF). La fenêtre s'ouvre dès le clic, sinon le navigateur la bloque. */
function openLabel(o,b){
  const w=window.open('','_blank'), lbl=b.innerHTML, done=()=>{ b.disabled=false; b.innerHTML=lbl; };
  const show=url=>{
    if(/^data:/i.test(url)){ const bin=atob(url.split(',')[1]||''), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); url=URL.createObjectURL(new Blob([u],{type:'application/pdf'})); setTimeout(()=>URL.revokeObjectURL(url),60000); }
    if(w) w.location.href=url; else window.open(url,'_blank');
  };
  if(o.label_url){ show(o.label_url); return; }
  b.disabled=true; b.textContent='…';
  apiReq('/api/orders/'+encodeURIComponent(o._srvId)+'/label',{method:'POST',auth:true,timeout:30000})
    .then(d=>{ done(); if(d&&d.url){ o.label_url=d.url; saveOrders(); show(d.url); } else { if(w) w.close(); toast('Bon indisponible'); } })
    .catch(e=>{ done(); if(w) w.close(); toast((e.body&&e.body.error)||'Bon indisponible'); });
}
function savePass(fm){
  const g=n=>String(fm.elements.namedItem(n).value), e=$('#pwf-e');
  let m='';
  if(g('np').length<8) m='Le nouveau mot de passe doit avoir 8 caractères minimum.';
  else if(g('np')!==g('np2')) m='La confirmation ne correspond pas.';
  if(m){ e.textContent=m; e.hidden=false; return; }
  const cp=g('cp'), np=g('np');
  apiReq('/api/auth/change-password',{method:'POST',body:{currentPassword:cp,newPassword:np}})
    .then(d=>{ if(d&&d.token){ try{ sessionStorage.setItem('rs_session',d.token); }catch(x){} } fm.reset(); e.hidden=true; toast('Mot de passe modifié, autres appareils déconnectés'); })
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
      if(Array.isArray(d.herocats)) HEROCATS=d.herocats;
      if(d.catimg&&typeof d.catimg==='object') CATIMG=d.catimg;
      const pv={}; ['blacklist','coupons'].forEach(x=>{ if(Array.isArray(d[x])) pv[x]=d[x]; });
      if(d.costs&&typeof d.costs==='object') pv.costs=d.costs;
      if(d.return_fee!=null) pv.return_fee=d.return_fee;
      if(Object.keys(pv).length) apiReq('/api/settings/private',{method:'PUT',auth:true,body:pv}).then(()=>{ PRIV=null; PRIV_P=null; render(); }).catch(syncFail);
      if(Array.isArray(d.orders)){ orders=d.orders; saveOrders(); }
      persist(); rebuild(); applyLang(); renderFoot(); render(); toast('Sauvegarde importée');
      pushStoreAll().catch(syncFail);
    });
  };
  fr.readAsText(f);
}

/* ---- Événements admin ---- */
document.addEventListener('click',e=>{ if(NOTIF.open&&!(e.target.closest&&e.target.closest('.nbell,#npanel'))){ NOTIF.open=false; notifPaint(); } },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&NOTIF.open){ NOTIF.open=false; notifPaint(); const b=$$('.nbell').find(x=>x.offsetParent); if(b) b.focus(); } });
document.addEventListener('click',e=>{
  if(e.target.id==='am'){ amClose(); return; }
  const b=e.target.closest('[data-a]'); if(!b) return;
  const a=b.dataset.a, k=b.dataset.k;
  if(a==='logout'){ admOK=false; ordSynced=false; try{ sessionStorage.removeItem('rs_admin'); sessionStorage.removeItem('rs_session'); }catch(x){} go('/'); return; }
  if(a==='notif'){ notifToggle(!NOTIF.open); return; }
  if(a==='notif-sync'){ notifSync(true); return; }
  if(a==='notif-all'){ NOTIF.items.forEach(n=>n.read=true); NOTIF.unread=0; notifPaint(); apiReq('/api/orders/notifications/read',{method:'POST',auth:true,body:{}}).catch(()=>{}); return; }
  if(a==='notif-go'){
    const n=NOTIF.items.find(x=>String(x.id)===b.dataset.id);
    if(n&&!n.read){ n.read=true; NOTIF.unread=Math.max(0,NOTIF.unread-1); apiReq('/api/orders/notifications/read',{method:'POST',auth:true,body:{id:n.id}}).catch(()=>{}); }
    NOTIF.open=false; notifPaint();
    const o=orders.find(x=>x._srvId===b.dataset.o);
    if(o) ordModal(o); else toast('Commande introuvable dans la liste');
    return;
  }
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
    amConfirm('Supprimer cette série ?','\u00ab '+s.name+' \u00bb et ses '+s.vols.length+' volume(s) seront retirés de la boutique.','Supprimer',()=>{ SERIES=SERIES.filter(x=>x.k!==k); persist(); rebuild(); render(); toast('Série supprimée'); pushDelSeries(k).catch(syncFail); });
    return;
  }
  if(a==='clear-img'){ setImg(b.dataset.fld,''); return; }
  if(a==='wsel'){ AD.wsel=+b.dataset.w; repPaint(); return; }
  if(a==='cost-o'){ const c=b.closest('.cost-c'), i=c.querySelector('.cost-in'); i.hidden=!i.hidden; b.setAttribute('aria-expanded',!i.hidden); return; }
  if(a==='cf'){ AD.cf=b.dataset.v; render(); return; }
  if(a==='bl-add'){ const p=b.dataset.p; amConfirm('Bloquer ce numéro ?','Les prochaines commandes passées avec le '+p+' seront refusées sur le site.','Bloquer',()=>privSet('blacklist',PRIV.blacklist.concat([{phone:p,reason:'Bloqué depuis l\u2019admin',at:new Date().toISOString()}]),'Numéro bloqué')); return; }
  if(a==='bl-del'){ const k2=pkey(b.dataset.p); privSet('blacklist',PRIV.blacklist.filter(x=>pkey(x.phone)!==k2),'Numéro débloqué'); return; }
  if(a==='cp-new'){ cpForm(-1); return; }
  if(a==='cp-edit'){ cpForm(+b.dataset.i); return; }
  if(a==='cp-tog'){ const i=+b.dataset.i; privSet('coupons',PRIV.coupons.map((c,j)=>j===i?Object.assign({},c,{on:b.checked}):c),b.checked?'Code activé':'Code désactivé'); return; }
  if(a==='cp-del'){ const i=+b.dataset.i, c=PRIV.coupons[i]; if(!c) return; amConfirm('Supprimer ce code ?','Le code « '+c.code+' » ne fonctionnera plus.','Supprimer',()=>privSet('coupons',PRIV.coupons.filter((x,j)=>j!==i),'Code supprimé')); return; }
  if(a==='o-edit'){ const o=curOrd(); if(o) ordEdit(o); return; }
  if(a==='o-back'){ const o=curOrd(); if(o) ordModal(o); else amClose(); return; }
  if(a==='o-print'){ const o=curOrd(); if(!o) return; if(o.carrier&&o.tracking&&o._srvId) openLabel(o,b); else printSlip(o); return; }
  if(a==='o-note'){
    const o=curOrd(); if(!o||!o._srvId) return;
    b.disabled=true;
    apiReq('/api/orders/'+encodeURIComponent(o._srvId),{method:'PATCH',auth:true,body:{admin_note:$('#o-note').value.trim()}})
      .then(d=>{ ordApply(o,d); toast('Note enregistrée'); }).catch(()=>toast('Note non enregistrée (serveur injoignable)')).finally(()=>{ b.disabled=false; });
    return;
  }
  if(a==='fees-sync'){
    b.disabled=true;
    apiReq('/api/settings/ship-refresh',{method:'POST',auth:true,timeout:20000})
      .then(d=>{ if(d&&d.fees) SHIP_FEES=d.fees; if(PRIV) PRIV.fees_at=+d.at||Date.now(); render(); toast('Tarifs du transporteur mis à jour'); })
      .catch(x=>{ b.disabled=false; toast((x&&x.body&&x.body.error)||'Transporteur injoignable'); });
    return;
  }
  if(a==='ci-edit'){ ciForm(k); return; }
  if(a==='ci-pick'){ const u=b.dataset.u, h=document.querySelector('#cif input[name="img"]'); if(h) h.value=u; $('#pv-img').innerHTML='<img src="'+esc(cImg(u,300))+'" alt="">'; $('#lnk-img').value=/^https?:/i.test(u)?u:''; document.querySelectorAll('#cif .ci-pick button').forEach(x=>x.setAttribute('aria-pressed',x===b)); return; }
  if(a==='hc-new'){ hcForm(-1); return; }
  if(a==='hc-edit'){ hcForm(+b.dataset.i); return; }
  if(a==='hc-tog'){ const c=HEROCATS[+b.dataset.i]; if(c){ c.on=b.checked; persist(); toast(c.on?'Affichée dans le hero':'Masquée du hero'); pushHeroCats().catch(syncFail); } return; }
  if(a==='hc-del'){
    const i=+b.dataset.i, c=HEROCATS[i]; if(!c) return;
    amConfirm('Supprimer cette catégorie ?','\u00ab '+c.fr+' \u00bb sera retirée du hero.','Supprimer',()=>{ HEROCATS.splice(i,1); persist(); render(); toast('Catégorie supprimée'); pushHeroCats().catch(syncFail); });
    return;
  }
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
  if(a==='o-selall'){ const el=orders.filter(canParcel), all=el.every(o=>AD.osel[o.id]); AD.osel={}; if(!all) el.forEach(o=>{ AD.osel[o.id]=true; }); render(); return; }
  if(a==='o-bulk'){
    const sel=orders.filter(o=>canParcel(o)&&AD.osel[o.id]); if(!sel.length) return;
    const bc=$('#o-bc'), c=bc?bc.value:['anderson','yalidine','zr'].find(x=>CARR&&CARR[x]); if(!c) return;
    amConfirm('Créer '+sel.length+' colis '+CARRN[c]+' ?','Les colis sont envoyés pour de vrai chez '+CARRN[c]+' : '+sel.map(o=>o.id).join(', ')+'.','Créer les colis',async()=>{
      let ok=0, relay=[], bad=[];
      for(let i=0;i<sel.length;i++){
        const o=sel[i]; toast('Colis '+(i+1)+' / '+sel.length+'…');
        try{
          const d=await apiReq('/api/orders/'+encodeURIComponent(o._srvId)+'/parcel',{method:'POST',auth:true,body:{carrier:c},timeout:45000});
          if(d&&d.needStops){ relay.push(o.id); continue; }
          Object.assign(o,{carrier:(d&&d.carrier)||c,tracking:(d&&d.tracking)||'',tracking_status:(d&&d.status)||'',label_url:(d&&d.label)||''}); ok++;
        }catch(e){ bad.push(o.id+' : '+((e.body&&e.body.error)||e.message)); }
        delete AD.osel[o.id];
      }
      saveOrders(); render();
      const msg=[ok+' colis créé'+(ok>1?'s':'')];
      if(relay.length) msg.push('Point relais à choisir dans la fiche : '+relay.join(', '));
      if(bad.length) msg.push('Échec : '+bad.join(' · '));
      if(relay.length||bad.length) amConfirm('Colis créés',msg.join('\n'),'OK',()=>{}); else toast(msg[0]);
    });
    return;
  }
  if(a==='o-sync'){
    b.disabled=true; b.textContent='Vérification…';
    apiReq('/api/orders/sync-tracking',{method:'POST',auth:true,timeout:120000})
      .then(async d=>{ await syncOrders(); render(); const n=(d&&d.changed&&d.changed.length)||0; toast((d&&d.checked||0)+' colis vérifié'+((d&&d.checked)>1?'s':'')+' · '+n+' commande'+(n>1?'s':'')+' mise'+(n>1?'s':'')+' à jour'); })
      .catch(e=>{ b.disabled=false; b.textContent='Actualiser les suivis'; toast((e.body&&e.body.error)||'Suivi indisponible'); });
    return;
  }
  if(a==='px-refresh'){
    const id=b.dataset.id, o=orders.find(x=>x._srvId===id); if(!o) return;
    b.disabled=true; b.textContent='…';
    apiReq('/api/orders/'+encodeURIComponent(id)+'/tracking',{auth:true,timeout:20000})
      .then(d=>{ if(d&&d.status){ o.tracking_status=d.status; if(d.order_status) o.status=d.order_status; saveOrders(); render(); } ordModal(o); toast('Suivi : '+(o.tracking_status||'—')); })
      .catch(e=>{ b.disabled=false; b.textContent='Actualiser le suivi'; toast((e.body&&e.body.error)||'Suivi indisponible'); });
    return;
  }
  if(a==='px-label'){ const o=orders.find(x=>x._srvId===b.dataset.id); if(o) openLabel(o,b); return; }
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
    if(PRIV&&PRIV.err) PRIV=null;
    ensurePriv().then(()=>{
      if(PRIV.err){ toast('Serveur injoignable, sauvegarde incomplète annulée'); return; }
      download('ray-store-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({version:1,seeded:DEF.series.map(x=>x.k),series:SERIES,soon:SOON,homesec:HOMESEC,hero:HERO,herocats:HEROCATS,catimg:CATIMG,blacklist:PRIV.blacklist,coupons:PRIV.coupons,costs:PRIV.costs,return_fee:PRIV.return_fee,store:{name:STORE.name,whatsapp:STORE.whatsapp,instagram:STORE.instagram},ship:{home:SHIP.home,stopdesk:SHIP.stopdesk},orders},null,2),'application/json');
      toast('Sauvegarde téléchargée');
    });
    return;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id&&(el.id.indexOf('hero-')===0||el.id.indexOf('col-')===0)){ const it=el.value?byId(el.value):null; const row=el.closest('.imgrow'); const box=row&&row.querySelector('.imgprev'); if(box) box.innerHTML=it?itemCover(it):'<span>Aucune</span>'; return; }
  if(el.dataset.aStatus){ const o=orders.find(x=>x.id===el.dataset.aStatus); if(o){ o.status=el.value; saveOrders(); render(); toast('Statut mis à jour'); if(o._srvId){ apiReq('/api/orders/'+encodeURIComponent(o._srvId)+'/status',{method:'PATCH',auth:true,body:{status:o.status,notes:o.notes||''}}).catch(()=>toast('Statut non synchronisé avec le serveur')); } } return; }
  if(el.dataset.aOsel!==undefined){ AD.osel[el.dataset.aOsel]=el.checked; render(); return; }
  if(el.id==='wm'||el.id==='wz'){ AD[el.id]=el.value; repPaint(); return; }
  if(el.id==='rm'){ AD.rm=el.value; repLoad(); return; }
  if(el.id==='rfee'){ const v=el.value; apiReq('/api/settings/private',{method:'PUT',auth:true,body:{return_fee:v}}).then(()=>{ PRIV.return_fee=v===''?null:+v; toast('Frais de retour enregistrés'); repLoad(); }).catch(syncFail); return; }
  if(el.dataset.aCost||el.dataset.aCostg){
    const g=el.dataset.aCostg&&costGroups().find(x=>x.k===el.dataset.aCostg), c=g&&costMain(g);
    const keys=g?g.l.filter(s=>costOf(s.k)==null||costOf(s.k)===c).map(s=>s.k):[el.dataset.aCost];
    costSave(keys,el.value).then(()=>{ costSync(); toast(keys.length>1?'Prix d\u2019achat enregistré pour '+keys.length+' produits':'Prix d\u2019achat enregistré'); repLoad(); }).catch(syncFail); return;
  }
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
  else if(f.id==='hcf'){ e.preventDefault(); saveHeroCat(f); }
  else if(f.id==='cif'){ e.preventDefault(); saveCatImg(f); }
  else if(f.id==='oef'){ e.preventDefault(); saveOrdEdit(f); }
  else if(f.id==='cpf'){ e.preventDefault(); saveCoupon(f); }
  else if(f.id==='blf'){
    e.preventDefault();
    const ph=String(f.elements.namedItem('phone').value).trim(), er=$('#blf-e');
    if(pkey(ph).length<9){ er.textContent='Numéro invalide.'; er.hidden=false; return; }
    if(isBl(ph)){ er.textContent='Ce numéro est déjà bloqué.'; er.hidden=false; return; }
    privSet('blacklist',PRIV.blacklist.concat([{phone:ph,reason:String(f.elements.namedItem('reason').value).trim(),at:new Date().toISOString()}]),'Numéro bloqué');
  }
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
const ADMIN_ROUTES=['/admin','/admin/products','/admin/new','/admin/new/book','/admin/new/goods','/admin/coupons','/admin/soon','/admin/orders','/admin/settings','/admin/clients','/admin/stats'];
function isKnownRoute(p){
  if(SPA_ROUTES.indexOf(p)>=0||ADMIN_ROUTES.indexOf(p)>=0) return true;
  if(p.indexOf('/admin/edit/')===0&&p.length>12) return true;
  return false;
}
function applySeo(){
  if(document.body.classList.contains('adm')) return;
  const defD='raystore, la boutique en ligne de mangas, manhwas, novels, figurines et goodies en Algérie. Paiement à la livraison dans les 69 wilayas.';
  const OG_DEF='https://raystore.space/p/og-banner.png?v=8';
  let ti=t('title'), de=defD, img=OG_DEF, url=location.origin+location.pathname+location.search;
  const p=route.path;
  if(p.indexOf('/p/')===0){
    const it=byId(p.slice(3));
    if(it){
      const st=Math.max(0,+it.s.stock||0);
      const syn=it.s.desc?String(it.s.desc).replace(/\s+/g,' ').trim():'';
      ti=itemTitle(it).replace(/\s*\u2014\s*/g,' ')+' | '+STORE.name;
      de=(syn?syn+' ':'')+'Prix : '+fmt(it.price)+' · '+(st>0?('En stock ('+st+' exemplaires)'):'Épuisé')+'. Paiement à la livraison en Algérie.';
      if(it.s.img&&/^https?:\/\//.test(it.s.img)) img=it.s.img;
      url=location.origin+location.pathname;
    }else{
      ti='Page introuvable | '+STORE.name;
      de="La page demandée n'existe pas ou n'est plus disponible.";
    }
  }else if(p==='/catalogue'){ ti='Catalogue manga et goodies | raystore'; de='Tous les mangas, manhwas, novels, figurines et goodies disponibles chez raystore. Paiement à la livraison partout en Algérie.'; }
  else if(p==='/shipping'){ ti='Livraison et paiement en Algérie | raystore'; de='Tarifs et délais de livraison raystore dans les 69 wilayas, à domicile ou en point relais. Tu paies à la réception.'; }
  else if(!isKnownRoute(p)){
    ti='Page introuvable | '+STORE.name;
    de="La page demandée n'existe pas ou n'est plus disponible.";
  }
  document.title=ti;
  const dm=document.querySelector('meta[name="description"]'); if(dm) dm.setAttribute('content',de);
  const set=(sel,v)=>{ const m=document.querySelector(sel); if(m) m.setAttribute('content',v); };
  set('meta[property="og:title"]',ti); set('meta[property="og:description"]',de);
  set('meta[property="og:image"]',img);
  set('meta[property="og:url"]',url);
}
/* Admin : le menu reste en place, seul le contenu change. La pastille glisse d'un onglet à l'autre. */
let admPath='';
function admSwap(html,p){
  const from=admPath; admPath=p;
  const sh=$('#app .adm-shell'); if(!sh) return false;
  const tp=document.createElement('template'); tp.innerHTML=html;
  const nw=tp.content.querySelector('.adm-shell'); if(!nw) return false;
  const old=sh.querySelector('nav [aria-current]'), main=nw.querySelector('.adm-main');
  sh.querySelector('.name').textContent=nw.querySelector('.name').textContent;
  sh.querySelectorAll('nav .item,.mtop a').forEach(a=>{
    const n=nw.querySelector((a.matches('.item')?'nav ':'.mtop ')+'a[href="'+a.getAttribute('href')+'"]'); if(!n) return;
    if(n.hasAttribute('aria-current')) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    const b=a.querySelector('.badge'), nb=n.querySelector('.badge'); if(b) b.remove(); if(nb) a.appendChild(nb);
  });
  sh.querySelector('.adm-main').replaceWith(main); sh.querySelector('#npanel').replaceWith(nw.querySelector('#npanel'));
  if(from===p) return true;
  const w=sh.querySelector('.sidebar .scry[data-state="open"]'); if(w) scryClose(w);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return true;
  main.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'});
  const cur=sh.querySelector('nav [aria-current]');
  if(cur&&old&&cur!==old){
    const a=old.getBoundingClientRect(), b=cur.getBoundingClientRect();
    if(a.width&&b.width) cur.animate([{transform:'translate('+(a.left-b.left+(a.width-b.width)/2)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:340,easing:'cubic-bezier(.3,1.25,.5,1)',pseudoElement:'::before'});
  }
  return true;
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
      notifStart();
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
  if(!(isAd&&admSwap(html,p))) $('#app').innerHTML=html;
  if(p==='/catalogue') syncCat();
  sfPreview();
  renderFoot(); updateHdr();
  if(home){ startFlip(); syncHome(); }
  if(isAd){ const l=$('#lg-p'); if(l) l.focus(); }
  applySeo();
  if(p==='/checkout'){ mountTurnstile(); loadCom(wilaya); }
}
function updateHdr(){
  const n=cartCount(), b=$('#cartN'); b.hidden=n===0; b.textContent=n;
  let key=route.path==='/catalogue'?(route.q.type||'catalogue'):''; if(isGood(key)) key='goods';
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
  { const fp=$('#fpanel'); if(fp&&fp.open&&(e.target===fp||!e.target.closest('#fpanel'))) fp.removeAttribute('open'); }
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
  if((b=e.target.closest('[data-buy]'))){
    const id=b.dataset.buy, o=$('#pdQty');
    if(!cart[id]) addCart(id,o?Math.max(1,+o.textContent||1):1);
    if(cart[id]) go('/checkout');
    return;
  }
  if((b=e.target.closest('[data-add]'))){
    atcFx(b);
    const o=b.id==='pdAdd'?$('#pdQty'):null, q=o?Math.max(1,+o.textContent||1):1;
    addCart(b.dataset.add,q);
    if(o){ o.textContent='1'; const l=b.querySelector('.atc-l'); if(l) l.textContent=t('p_add_later'); }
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
    else { F[k]=v; if(k==='type') F.turl=''; }
    F.page=1; return syncCat();
  }
  if(e.target.closest('#freset')||e.target.closest('#creset2')){ F=newF({}); render(); return; }
  if(e.target.closest('#freset3')){ F=newF({}); render(); $('#fpanel').open=true; return; }
  if(e.target.closest('#fclose,#fshow')){ const p=$('#fpanel'); if(p) p.removeAttribute('open'); return; }
  if(e.target.closest('#cmore')){ F.page++; return syncCat(); }
  if(e.target.closest('[data-scue]')){ const h=$('.hero'); if(h&&h.nextElementSibling) h.nextElementSibling.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); return; }
  if((b=e.target.closest('[data-hft]'))){
    HF.type=b.dataset.hft; HF.page=1; syncHome();
    if(!b.classList.contains('hpill')){ const sec=$('#produits'); if(sec) sec.scrollIntoView({behavior:'smooth',block:'start'}); }
    return;
  }
  if(e.target.closest('#hmore')){ HF.page++; return syncHome(); }
});
let _catT=null;
app.addEventListener('input',e=>{
  /* Checkout : chaque frappe est gardée, un rendu de la page (retour sur l'onglet, mise à jour du stock) ne vide plus le formulaire. */
  const fk={'f-name':'name','f-phone':'phone','f-com':'com','f-addr':'addr','f-notes':'notes'}[e.target.id]; if(fk) form[fk]=e.target.value;
  if(e.target.id==='cq'){ F.q=e.target.value; F.page=1; clearTimeout(_catT); _catT=setTimeout(syncCat,120); }
  if(e.target.id==='hq'||e.target.id==='hmin'||e.target.id==='hmax'){ HF[e.target.id.slice(1)]=e.target.value; HF.page=1; clearTimeout(_catT); _catT=setTimeout(syncHome,150); }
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
  else if(id==='hsort'){ HF.sort=e.target.value; HF.page=1; syncHome(); }
  else if(id==='cseries'){ F.series=e.target.value; F.page=1; syncCat(); }
  else if(id==='shW'){ if(e.target.value){ wilaya=e.target.value; save(); } $('#shOut').innerHTML=shLook(e.target.value); }
  else if(id==='cwil'){ if(e.target.value){ wilaya=e.target.value; save(); refreshShip(); } }
  else if(id==='f-wil'){ if(e.target.value){ wilaya=e.target.value; save(); refreshShip(); form.com=''; loadCom(wilaya); } setErr('wil',''); }
  else if(e.target.name==='ship'){ shipM=e.target.value; $('#ckShip').textContent=fmt(shipCost()); $('#ckTot').textContent=fmt(ckTotal()); }
});
app.addEventListener('submit',e=>{ if(e.target.id==='order'){ e.preventDefault(); submitOrder(); } });
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return; // nouvel onglet : laissé au navigateur
  const a=e.target.closest('a[href^="/"],a[href^="#/"]'); if(!a||a.target||a.hasAttribute('download')) return;
  const h=a.getAttribute('href').replace(/^#/,''), p=h.split('?')[0];
  if(!isKnownRoute(p)&&!/^\/p\/[^/.]+$/.test(p)) return;
  e.preventDefault(); go(h);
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
    const sugs=[['/catalogue',t('all_popular')],['/catalogue?type=manga',t('nav_manga')],['/catalogue?type=manhwa',t('nav_manhwa')],['/catalogue?type=novel',t('nav_novel')],['/catalogue?type=goods',t('nav_goods')]];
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
window.addEventListener('online',()=>{ refreshAll(); });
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
