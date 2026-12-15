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

## Ajouter une annonce reçue sur WhatsApp

1. Ouvrir `data/offres.js`.
2. Copier un bloc `{ ... }` et le coller **en haut** de la liste.
3. Changer `id` (ex. `KH-0013`) et `slug` (ex. `serveur-cafe-sousse-kh-0013`) : ils doivent être uniques.
4. Remplir les champs avec le message de l'employeur. Les valeurs possibles sont listées en haut du fichier.
5. Choisir une `dateExpiration` (14 jours par défaut) : après cette date, l'annonce disparaît toute seule.
6. Enregistrer, puis :

```bash
git add data/offres.js
git commit -m "Ajout de l'annonce KH-0013"
git push
```

Vercel redéploie le site automatiquement en une à deux minutes.

**Retirer une annonce pourvue** : mettre `statut: "pourvue"`.

## ⚠️ Avant la mise en ligne publique

Les 12 annonces de `data/offres.js` sont des **exemples** pour le développement :
leurs numéros (`+216 00 xxx xxx`) n'existent pas.
Remplace-les par de vraies annonces avant de partager le site.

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
