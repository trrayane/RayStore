<p align="center">
  <img src="./docs/banner.png" alt="raystore — mangas, manhwas, novels & goodies" width="1000" />
</p>

<p align="center">
  <a href="https://raystore.space">
    <img src="https://img.shields.io/website?url=https%3A%2F%2Fraystore.space&label=raystore.space" alt="site en ligne" />
  </a>
  <a href="https://github.com/trrayane/RayStore/commits/main">
    <img src="https://img.shields.io/github/last-commit/trrayane/RayStore" alt="dernier commit" />
  </a>
  <img src="https://img.shields.io/badge/node-24.x-339933?logo=node.js&logoColor=white" alt="node 24" />
  <img src="https://img.shields.io/badge/d%C3%A9ploy%C3%A9%20sur-Vercel-000000?logo=vercel&logoColor=white" alt="vercel" />
  <a href="https://github.com/trrayane/RayStore/stargazers">
    <img src="https://img.shields.io/github/stars/trrayane/RayStore?style=flat" alt="stars" />
  </a>
  <a href="https://github.com/trrayane/RayStore/issues">
    <img src="https://img.shields.io/github/issues/trrayane/RayStore" alt="issues" />
  </a>
</p>

---

## Vends plus, plus simplement

**raystore** est une boutique e-commerce algérienne complète, pensée pour les fans d'anime : mangas, manhwas, novels, figurines, peluches et porte-clés. Boutique, administration et livraison tiennent dans un seul projet, déployé sur Vercel.

Le client commande en quelques secondes et paie à la livraison. Toi, tu reçois la commande sur Telegram avec la photo des articles, tu la confirmes sur WhatsApp et tu crées le colis en un clic.

### Pourquoi raystore

- **Paiement à la livraison** : commande sans compte, dans les 69 wilayas, à domicile ou en point relais, avec frais de livraison par wilaya.
- **Livraison intégrée** : création de colis Yalidine, ZR Express et Anderson Delivery, une par une ou par lot, étiquette imprimable et suivi mis à jour automatiquement toutes les heures.
- **Notifications instantanées** : chaque commande arrive sur Telegram avec la photo de chaque article, plus les alertes **Épuisé** et **Réassort**.
- **Boutique rapide et bilingue** : français et arabe, recherche instantanée, filtres, favoris, installable comme une application (PWA).
- **Protégée** : captcha Turnstile, liste noire de clients, admin sous JWT, mots de passe hachés.
- **Trouvable sur Google** : pages produits rendues côté serveur, Open Graph, JSON-LD et `sitemap.xml`.

## Démarrage rapide

### 1. Récupère le projet

**Prérequis** : Node.js 24.x et une base PostgreSQL (Neon conseillé).

```bash
git clone https://github.com/trrayane/RayStore.git raystore
cd raystore
npm install
```

### 2. Configure ta boutique

Copie le modèle et remplis au minimum `DATABASE_URL`, `ADMIN_PASSWORD` et `JWT_SECRET` (toutes les variables sont listées plus bas) :

```bash
cp .env.example .env
```

### 3. Lance-la

```bash
npm run dev
```

La boutique tourne sur `http://localhost:3000` et l'administration sur `http://localhost:3000/admin`. Les tables de la base se créent toutes seules au premier démarrage.

## Ce que tu as dans l'admin

1. **Tableau de bord** : chiffre d'affaires, meilleures ventes, statuts des commandes.
2. **Produits** : livres par tomes, goodies, images (converties en WebP via Cloudinary), stock et mise en avant.
3. **Commandes** : statuts, confirmation WhatsApp pré-remplie, création de colis par lot, export CSV.
4. **Clients** : historique par client et liste noire.
5. **Codes promo**, **mouvements de stock**, **bannière d'accueil**, **images de catégories** et **transporteurs**.

## Stack

| Couche | Technologie |
| --- | --- |
| Boutique | HTML, CSS et JavaScript sans framework (`index.html` + `assets/`) |
| Serveur | Node.js 24, Express |
| Base de données | PostgreSQL (Neon) via `pg` |
| Hébergement | Vercel (fonctions + tâche planifiée horaire pour le suivi des colis) |
| Images | Cloudinary (WebP via `sharp`), repli en base |
| Notifications | Telegram Bot API |
| Livraison | Yalidine, ZR Express, Anderson Delivery (Ecotrack) |

<details>
<summary><b>Variables d'environnement</b></summary>

| Variable | Requise | Rôle |
| --- | --- | --- |
| `DATABASE_URL` | ✔ | Connexion PostgreSQL (Neon) |
| `DATABASE_URL_UNPOOLED` | option | Variante sans pooling (Neon) |
| `ADMIN_PASSWORD` | ✔ | Mot de passe de l'administration |
| `JWT_SECRET` | ✔ | Signature des tokens de l'API |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | option | Notifications de commandes et alertes de stock |
| `PUBLIC_URL` | option | URL publique (sitemap, liens, photos Telegram) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | option | Hébergement des images |
| `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | option | Captcha anti-robot au moment de la commande |
| `YALIDINE_API_ID` / `YALIDINE_API_TOKEN` | option | Colis Yalidine |
| `YALIDINE_FROM_WILAYA` / `YALIDINE_WEIGHT` | option | Wilaya de départ (défaut `Alger`) et poids (défaut `1`) |
| `ZREXPRESS_API_KEY` / `ZREXPRESS_TENANT_ID` | option | Colis ZR Express |
| `ANDERSON_API_TOKEN` | option | Colis Anderson Delivery (Ecotrack) |
| `ANDERSON_BASE_URL` | option | URL du tenant Ecotrack |
| `ANDERSON_AUTO_VALIDATE` | option | `1` remet le colis au transporteur dès sa création, `0` (défaut) le laisse annulable |
| `PORT` | option | Port local (défaut `3000`) |

Un transporteur reste « **Non configuré** » tant que ses clés manquent : ajoute-les dans `.env`, puis sur Vercel avec `vercel env add`, et redéploie.

</details>

<details>
<summary><b>Structure du projet</b></summary>

```
raystore/
├── index.html          # Page de la boutique et de l'admin
├── assets/             # app.js, app.css, polices
├── server.js           # Express : API, SEO, sitemap, fichiers statiques
├── api/index.js        # Point d'entrée Vercel
├── db.js               # Connexion Postgres + migrations
├── routes/             # auth, products, orders, stock, soon, hero, settings, upload, export
├── carriers.js         # Yalidine / ZR Express / Anderson Delivery
├── shipping.js         # Frais de livraison par wilaya
├── shop_rules.js       # Codes promo et liste noire
├── telegram.js         # Notifications de commandes (avec photos)
├── stock_alerts.js     # Alertes Épuisé / Réassort
├── stock_journal.js    # Journal des mouvements de stock
├── cloudinary.js       # Envoi des images + conversion WebP
├── middleware/         # Authentification JWT, limitation de débit
├── sw.js               # Service worker (PWA)
└── vercel.json         # Réécritures, fonctions, tâche planifiée
```

</details>

<details>
<summary><b>API</b></summary>

**Publique**

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | État du service |
| GET | `/api/products` | Catalogue actif |
| GET | `/api/soon`, `/api/hero`, `/api/settings` | Sections et paramètres publics |
| POST | `/api/orders` | Nouvelle commande (stock décrémenté, notification Telegram) |
| GET | `/api/upload/img/:id` | Image stockée en base |
| GET | `/sitemap.xml`, `/robots.txt`, `/p/:id` | SEO rendu côté serveur |

**Administration** (en-tête `Authorization: Bearer <token>`)

| Méthode | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | Connexion, renvoie le token |
| GET / POST / PUT / DELETE | `/api/products…` | Gestion du catalogue (`/all`, `/replace`, `/:k`) |
| GET / PATCH / DELETE | `/api/orders…` | Liste, statistiques, statut, suppression |
| GET / POST | `/api/orders/carriers`, `/carriers/test` | État et test des transporteurs |
| POST / GET | `/api/orders/:id/parcel`, `/:id/tracking`, `/:id/label`, `/:id/cancel-parcel` | Colis, suivi, étiquette, annulation |
| POST | `/api/orders/sync-tracking` | Mise à jour du suivi de tous les colis |
| GET | `/api/stock/movements` | Journal des mouvements de stock |
| POST / GET / DELETE | `/api/upload…` | Images |
| PUT | `/api/soon`, `/api/hero`, `/api/settings` | Contenu et paramètres |
| GET | `/api/export/json` | Sauvegarde complète |

</details>

## Déploiement

```bash
vercel --prod
```

`vercel.json` envoie `/api/*` vers la fonction serverless et lance la synchronisation du suivi des colis toutes les heures. Après un déploiement, vérifie `/sitemap.xml`, `/robots.txt` et l'arrivée sur Telegram d'une commande de test.

---

<p align="center">
  Conçu et développé avec passion par <a href="https://github.com/trrayane">trrayane</a> · <a href="https://raystore.space">raystore.space</a>
</p>
