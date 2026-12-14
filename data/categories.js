// Les catégories de missions.
// `icon` est le nom d'une icône Lucide (voir components/ui/CategoryIcon.js).
const categories = [
  { slug: "restauration", icon: "Utensils", name: { fr: "Restauration et cafés", en: "Restaurants and cafés" } },
  { slug: "hotellerie", icon: "Hotel", name: { fr: "Hôtellerie et tourisme", en: "Hotels and tourism" } },
  { slug: "commerce", icon: "ShoppingBag", name: { fr: "Commerce et vente", en: "Retail and sales" } },
  { slug: "evenements", icon: "PartyPopper", name: { fr: "Événements et mariages", en: "Events and weddings" } },
  { slug: "agriculture", icon: "Sprout", name: { fr: "Agriculture et récoltes", en: "Farming and harvests" } },
  { slug: "chantier", icon: "Hammer", name: { fr: "Chantier et bricolage", en: "Building and repairs" } },
  { slug: "demenagement", icon: "Truck", name: { fr: "Déménagement et manutention", en: "Moving and handling" } },
  { slug: "menage", icon: "Sparkles", name: { fr: "Ménage et aide à domicile", en: "Cleaning and home help" } },
  { slug: "livraison", icon: "Bike", name: { fr: "Livraison", en: "Delivery" } },
  { slug: "animation", icon: "Smile", name: { fr: "Animation et enfants", en: "Entertainment and kids" } },
  { slug: "cours", icon: "GraduationCap", name: { fr: "Cours et soutien scolaire", en: "Tutoring" } },
  { slug: "autres", icon: "Briefcase", name: { fr: "Autres missions", en: "Other jobs" } },
];

export default categories;

export function getCategorie(slug) {
  return categories.find((c) => c.slug === slug);
}
