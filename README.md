# Khedma

Plateforme tunisienne de **missions courtes et de travail saisonnier**.
Les employeurs publient des annonces (à la journée, à la semaine, au mois ou pour la saison),
les candidats les consultent et contactent l'employeur directement par téléphone ou WhatsApp.

Site en trois langues : **français** (`/fr`), **anglais** (`/en`) et **arabe, en dérja tunisienne** (`/ar`, de droite à gauche).

## Technologies

- [Next.js 16](https://nextjs.org) (App Router) en **JavaScript**
- [Tailwind CSS 4](https://tailwindcss.com)
- [Lucide React](https://lucide.dev) pour les icônes
- [React Hook Form](https://react-hook-form.com) + [Yup](https://github.com/jquense/yup) pour le formulaire de publication
- Police **Cairo** (auto-hébergée avec `@fontsource-variable/cairo`)
- Pas de base de données : les annonces sont dans `data/offres.js`

## Lancer le projet

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000 (redirige vers `/fr` ou `/en` selon la langue du navigateur).

Autres commandes :

```bash
npm run lint    # vérifie le code
npm run build   # construit la version de production
npm start       # lance la version de production
```

## Structure du projet

```
app/
  [lang]/                  # toutes les pages, pour chaque langue (fr, en)
    layout.js              # Navbar + Footer + <html lang>
    page.js                # Accueil
    offres/page.js         # Liste + filtres (lit searchParams)
    offres/[slug]/page.js  # Détail d'une annonce
    categories/…           # Catégories
    publier/page.js        # Formulaire "Publier une annonce"
    contact/page.js
    a-propos/page.js
    not-found.js           # Page 404
  globals.css              # Couleurs (@theme) + motif zellij
  icon.svg                 # Icône du site (favicon)
components/
  layout/                  # Navbar, Footer
  home/                    # Recherche, filtres rapides, catégories
  offres/                  # Carte d'annonce, filtres, boutons de contact…
  publier/                 # Formulaire de publication
  ui/                      # Logo, icônes, titres de section
data/
  offres.js                # ⭐ les annonces (c'est ici que l'admin travaille)
  categories.js
  gouvernorats.js          # les 24 gouvernorats
  site.js                  # numéro WhatsApp de l'administrateur
dictionaries/
  fr.js, en.js, ar.js      # tous les textes de l'interface (ar = dérja tunisienne)
lib/
  offres.js                # filtrer, trier, statut (active / expirée / pourvue)
  dates.js                 # dates à l'heure de la Tunisie
  format.js                # salaire, durée, téléphone
  whatsapp.js              # liens wa.me avec message pré-rempli
  geo.js                   # position, distance (Haversine), liens Google Maps
  i18n.js                  # dictionnaires, sens de lecture (rtl pour l'arabe)
  locales.js               # liste des langues (fr, en, ar)
proxy.js                   # redirige "/" vers "/fr", "/en" ou "/ar" selon le téléphone
```

## Base de données (Supabase) et espace admin

Les annonces sont dans une base **Supabase** (projet `khedma`, région Paris).

- **Le formulaire `/publier`** enregistre l'annonce avec le statut `en_attente` (invisible sur le site)
  et donne une référence à l'employeur (ex. `KH-0013`). WhatsApp reste possible, en option.
- **L'espace admin `/admin`** (email + mot de passe) : valider, refuser, marquer « pourvue »,
  prolonger de 7 jours, archiver. Après chaque action, les pages du site sont recalculées.
- **La sécurité** est dans la base (RLS), pas dans le code du site :
  - un visiteur ne lit que les annonces `active` et `pourvue` ;
  - personne ne peut écrire directement dans la table : le formulaire passe par la fonction
    `soumettre_offre()`, qui revérifie les champs et met toujours `en_attente` ;
  - seuls les comptes listés dans la table `admins` peuvent modifier les annonces.
- Le schéma complet est dans `supabase/migrations/0001_khedma.sql`,
  les annonces d'exemple dans `supabase/seed.sql` (généré par `node scripts/seed-sql.mjs`).

### Variables d'environnement

Dans `.env.local` (jamais commité) et dans Vercel (Settings > Environment Variables) :

```
NEXT_PUBLIC_SUPABASE_URL=https://<projet>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

La clé « publishable » est faite pour être publique. La clé **secret / service_role** ne doit
jamais être mise dans ce projet.
Sans ces variables, le site lit `data/offres.js` et le formulaire repasse par WhatsApp.

### Ajouter un admin

1. Supabase > Authentication > Users > « Add user » (email + mot de passe, « Auto Confirm User »).
2. Supabase > SQL Editor :

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'ton-email@exemple.com';
```

## ⚠️ Avant la mise en ligne publique

Les 12 annonces d'exemple (KH-0001 à KH-0012, dans la base et dans `data/offres.js`) servent au développement :
leurs numéros (`+216 00 xxx xxx`) n'existent pas.
Archive-les depuis `/admin` (ou supprime-les dans Supabase) avant de partager le site.

## Déploiement sur Vercel

1. Pousser le projet sur GitHub.
2. Sur [vercel.com](https://vercel.com), « Add New Project », choisir le dépôt, puis « Deploy ».
3. Mettre à jour `url` dans `data/site.js` avec l'adresse finale du site.

## Localisation (« Près de moi »), sans base de données

- Chaque annonce peut avoir `position: { lat, lng }` dans `data/offres.js`. L'employeur peut l'envoyer
  depuis le formulaire (bouton « Ajouter la position du lieu de travail ») : elle arrive dans le message
  WhatsApp sous forme de lien Google Maps, `https://maps.google.com/?q=LAT,LNG`.
- Sans position, la distance est calculée depuis le chef-lieu du gouvernorat (affichée « ≈ »).
- Le bouton « Près de moi » demande la position au navigateur du candidat, trie les offres par distance
  et propose un rayon (10, 25, 50, 100 km). **La position du candidat n'est jamais envoyée au serveur.**
- Carte **dans le site** avec [Leaflet](https://leafletjs.com) + OpenStreetMap (gratuit, sans clé API) :
  bouton « Liste | Carte » sur la page des offres, et petite carte sur chaque annonce (`components/map/OffresMap.js`).
  Leaflet est chargé seulement dans le navigateur (`import("leaflet")` dans un `useEffect`).
- Le bouton « Itinéraire » ouvre Google Maps pour le GPS (facultatif).
- Les tuiles OpenStreetMap sont gratuites pour un trafic modéré. Si le site grossit beaucoup, passer à un
  fournisseur de tuiles (MapTiler, Stadia…) en changeant une ligne dans `OffresMap.js`.

## Ajouter un texte dans les trois langues

1. Ajouter la clé dans `dictionaries/fr.js`, `dictionaries/en.js` **et** `dictionaries/ar.js` (mêmes clés partout).
2. L'utiliser dans le composant : `dict.maSection.maCle`.

En arabe, la page est en `dir="rtl"`. Pour que la mise en page s'inverse bien, utiliser les classes
Tailwind « logiques » : `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`… plutôt que
`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `border-l`. Pour une flèche : `rtl:rotate-180`.

## Choix techniques (pour comprendre le code)

- **`params` et `searchParams` sont des Promises** dans Next.js 15+ : on écrit toujours
  `const { lang } = await params`.
- **Filtres dans l'adresse** (`/fr/offres?gouvernorat=sousse&urgent=1`) : une recherche peut être
  partagée sur WhatsApp, et la page marche même sans JavaScript.
- **`export const revalidate = 3600`** : les pages sont recalculées au plus toutes les heures,
  pour que les annonces expirées disparaissent sans intervention.
- **Server Components par défaut** : seuls les composants qui ont besoin d'interactivité
  (`Navbar`, `FiltersPanel`, `SortSelect`, `ShareButton`, `PublierForm`) ont `"use client"`.
- **Cache Components désactivé** pour la V1 (plus simple). À activer plus tard si besoin.
