// Les catégories de missions.
// `icon` est le nom d'une icône Lucide (voir components/ui/CategoryIcon.js).
const categories = [
  { slug: "restauration", icon: "Utensils", name: { fr: "Restauration et cafés", en: "Restaurants and cafés", ar: "مطاعم وقهاوي" } },
  { slug: "hotellerie", icon: "Hotel", name: { fr: "Hôtellerie et tourisme", en: "Hotels and tourism", ar: "نزل وسياحة" } },
  { slug: "commerce", icon: "ShoppingBag", name: { fr: "Commerce et vente", en: "Retail and sales", ar: "تجارة وبيع" } },
  { slug: "evenements", icon: "PartyPopper", name: { fr: "Événements et mariages", en: "Events and weddings", ar: "أعراس وحفلات" } },
  { slug: "agriculture", icon: "Sprout", name: { fr: "Agriculture et récoltes", en: "Farming and harvests", ar: "فلاحة وجني" } },
  { slug: "chantier", icon: "Hammer", name: { fr: "Chantier et bricolage", en: "Building and repairs", ar: "بني وخدمة يد" } },
  { slug: "demenagement", icon: "Truck", name: { fr: "Déménagement et manutention", en: "Moving and handling", ar: "تحويل وتحميل" } },
  { slug: "menage", icon: "Sparkles", name: { fr: "Ménage et aide à domicile", en: "Cleaning and home help", ar: "تنظيف وعاونة في الدار" } },
  { slug: "livraison", icon: "Bike", name: { fr: "Livraison", en: "Delivery", ar: "توصيل" } },
  { slug: "animation", icon: "Smile", name: { fr: "Animation et enfants", en: "Entertainment and kids", ar: "تنشيط وصغار" } },
  { slug: "cours", icon: "GraduationCap", name: { fr: "Cours et soutien scolaire", en: "Tutoring", ar: "دروس وقراية" } },
  { slug: "autres", icon: "Briefcase", name: { fr: "Autres missions", en: "Other jobs", ar: "خدمات أخرى" } },
];

export default categories;

export function getCategorie(slug) {
  return categories.find((c) => c.slug === slug);
}
