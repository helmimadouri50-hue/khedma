// Toute la logique sur les annonces : lesquelles afficher, filtrer, trier.
// Les composants n'ont qu'à appeler ces fonctions.
import categories from "@/data/categories";
import gouvernorats from "@/data/gouvernorats";
import { addDays, todayInTunisia } from "./dates";

export const TYPES = ["journalier", "hebdomadaire", "mensuel", "saisonnier"];
export const PERKS = ["loge", "nourri", "transport"];
export const SALARY_STEPS = [30, 40, 50, 60];
const SORTS = ["recent", "urgent", "salary"];

// --- Statut d'une annonce -------------------------------------------------

// "active" | "expiree" | "pourvue"
export function getStatus(offre, now = new Date()) {
  if (offre.statut === "pourvue") return "pourvue";
  if (offre.dateExpiration < todayInTunisia(now)) return "expiree";
  return "active";
}

// Une annonce est "nouvelle" pendant 48 h après sa publication.
export function isNew(offre, now = new Date()) {
  return now - new Date(offre.publieLe) < 48 * 60 * 60 * 1000;
}

// La mission commence aujourd'hui ou demain.
export function startsSoon(offre, now = new Date()) {
  const today = todayInTunisia(now);
  return offre.dateDebut >= today && offre.dateDebut <= addDays(today, 1);
}

// --- Lecture des annonces -------------------------------------------------
// Ces fonctions reçoivent la liste des annonces (`list`).
// La liste vient de la base Supabase : voir lib/offres-source.js (côté serveur).

// Les annonces visibles, urgentes d'abord puis les plus récentes.
export function getActiveOffres(list, now = new Date()) {
  return sortOffres(
    list.filter((o) => getStatus(o, now) === "active"),
    "urgent"
  );
}

// Nombre d'annonces actives par catégorie : { restauration: 2, ... }
export function countByCategorie(list, now = new Date()) {
  const counts = Object.fromEntries(categories.map((c) => [c.slug, 0]));
  for (const o of getActiveOffres(list, now)) counts[o.categorie] = (counts[o.categorie] ?? 0) + 1;
  return counts;
}

export function getSimilarOffres(list, offre, now = new Date(), limit = 3) {
  return getActiveOffres(list, now)
    .filter((o) => o.id !== offre.id)
    .map((o) => ({
      o,
      score: (o.categorie === offre.categorie ? 2 : 0) + (o.gouvernorat === offre.gouvernorat ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.o);
}

// --- Salaire --------------------------------------------------------------

// Pour comparer des salaires payés au jour, à la semaine ou au mois,
// on calcule un équivalent approximatif par jour de travail
// (6 jours par semaine, 26 jours par mois).
// Renvoie null quand on ne peut pas comparer honnêtement :
// paiement à l'heure (on ne connaît pas le nombre d'heures) ou forfait pour une saison.
const DAYS = { jour: 1, semaine: 6, mois: 26 };

export function dailyEquivalent(offre) {
  const { montant, unite } = offre.salaire;
  if (unite === "heure") return null;
  if (unite === "forfait") {
    const days = DAYS[offre.duree.unite];
    return days ? montant / (days * offre.duree.valeur) : null;
  }
  return montant / DAYS[unite];
}

// --- Filtres --------------------------------------------------------------

// Les filtres viennent de l'adresse de la page : /fr/offres?gouvernorat=sousse&urgent=1
// Cette fonction transforme ces paramètres en un objet simple.
export function parseFilters(searchParams = {}) {
  const get = (key) => {
    const v = searchParams[key];
    return Array.isArray(v) ? v[0] : v;
  };
  const getList = (key) => {
    const v = searchParams[key];
    if (!v) return [];
    return (Array.isArray(v) ? v : String(v).split(",")).filter(Boolean);
  };
  // On garde seulement les valeurs connues : ?gouvernorat=zzz est ignoré.
  const oneOf = (value, allowed) => (allowed.includes(value) ? value : "");
  return {
    q: (get("q") ?? "").trim().slice(0, 60),
    gouvernorat: oneOf(get("gouvernorat"), gouvernorats.map((g) => g.slug)),
    categorie: oneOf(get("categorie"), categories.map((c) => c.slug)),
    type: oneOf(get("type"), TYPES),
    salaireMin: SALARY_STEPS.includes(Number(get("salaireMin"))) ? Number(get("salaireMin")) : 0,
    avantages: getList("avantages").filter((a) => PERKS.includes(a)),
    urgent: get("urgent") === "1",
    aujourdhui: get("aujourdhui") === "1",
    unJour: get("unJour") === "1",
    etudiants: get("etudiants") === "1",
    tri: oneOf(get("tri"), SORTS) || "recent",
  };
}

// Enlève les accents et met en minuscules : "Hôtel" -> "hotel"
function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function matchesKeyword(offre, q) {
  if (!q) return true;
  const cat = categories.find((c) => c.slug === offre.categorie);
  const haystack = normalize(
    [offre.titre, offre.description, offre.ville, offre.employeur, cat?.name.fr, cat?.name.en].join(" ")
  );
  return normalize(q)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function filterOffres(list, filters, now = new Date()) {
  return list.filter((o) => {
    if (!matchesKeyword(o, filters.q)) return false;
    if (filters.gouvernorat && o.gouvernorat !== filters.gouvernorat) return false;
    if (filters.categorie && o.categorie !== filters.categorie) return false;
    if (filters.type && o.type !== filters.type) return false;
    if (filters.salaireMin && (dailyEquivalent(o) ?? 0) < filters.salaireMin) return false;
    if (filters.avantages.some((a) => !o.avantages.includes(a))) return false;
    if (filters.urgent && !o.urgent) return false;
    if (filters.aujourdhui && !startsSoon(o, now)) return false;
    if (filters.unJour && !(o.duree.unite === "jour" && o.duree.valeur === 1)) return false;
    if (filters.etudiants && !o.etudiants) return false;
    return true;
  });
}

export function sortOffres(list, tri = "recent") {
  const copy = [...list];
  const byDate = (a, b) => new Date(b.publieLe) - new Date(a.publieLe);
  // Les salaires qu'on ne peut pas comparer (null) vont à la fin.
  if (tri === "salary") return copy.sort((a, b) => (dailyEquivalent(b) ?? -1) - (dailyEquivalent(a) ?? -1));
  if (tri === "urgent") return copy.sort((a, b) => Number(b.urgent) - Number(a.urgent) || byDate(a, b));
  return copy.sort(byDate);
}

// Nombre de filtres actifs (pour le bouton "Filtres (3)").
export function countActiveFilters(filters) {
  return (
    [filters.q, filters.gouvernorat, filters.categorie, filters.type].filter(Boolean).length +
    (filters.salaireMin ? 1 : 0) +
    filters.avantages.length +
    [filters.urgent, filters.aujourdhui, filters.unJour, filters.etudiants].filter(Boolean).length
  );
}

// Construit l'adresse /lang/offres avec des filtres modifiés.
// Exemple : offresHref("fr", filters, { urgent: true }) -> "/fr/offres?urgent=1"
export function offresHref(lang, filters, changes = {}) {
  const next = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.gouvernorat) params.set("gouvernorat", next.gouvernorat);
  if (next.categorie) params.set("categorie", next.categorie);
  if (next.type) params.set("type", next.type);
  if (next.salaireMin) params.set("salaireMin", String(next.salaireMin));
  if (next.avantages?.length) params.set("avantages", next.avantages.join(","));
  if (next.urgent) params.set("urgent", "1");
  if (next.aujourdhui) params.set("aujourdhui", "1");
  if (next.unJour) params.set("unJour", "1");
  if (next.etudiants) params.set("etudiants", "1");
  if (next.tri && next.tri !== "recent") params.set("tri", next.tri);
  const query = params.toString();
  return `/${lang}/offres${query ? `?${query}` : ""}`;
}

export const emptyFilters = parseFilters({});
