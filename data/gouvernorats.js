// Les 24 gouvernorats de Tunisie.
// `slug` sert dans les adresses (ex. /fr/offres?gouvernorat=sousse).
// `name` est utilisé en français et en anglais, `ar` en arabe.
const gouvernorats = [
  { slug: "tunis", name: "Tunis", ar: "تونس" },
  { slug: "ariana", name: "Ariana", ar: "أريانة" },
  { slug: "ben-arous", name: "Ben Arous", ar: "بن عروس" },
  { slug: "manouba", name: "Manouba", ar: "منوبة" },
  { slug: "nabeul", name: "Nabeul", ar: "نابل" },
  { slug: "zaghouan", name: "Zaghouan", ar: "زغوان" },
  { slug: "bizerte", name: "Bizerte", ar: "بنزرت" },
  { slug: "beja", name: "Béja", ar: "باجة" },
  { slug: "jendouba", name: "Jendouba", ar: "جندوبة" },
  { slug: "le-kef", name: "Le Kef", ar: "الكاف" },
  { slug: "siliana", name: "Siliana", ar: "سليانة" },
  { slug: "sousse", name: "Sousse", ar: "سوسة" },
  { slug: "monastir", name: "Monastir", ar: "المنستير" },
  { slug: "mahdia", name: "Mahdia", ar: "المهدية" },
  { slug: "sfax", name: "Sfax", ar: "صفاقس" },
  { slug: "kairouan", name: "Kairouan", ar: "القيروان" },
  { slug: "kasserine", name: "Kasserine", ar: "القصرين" },
  { slug: "sidi-bouzid", name: "Sidi Bouzid", ar: "سيدي بوزيد" },
  { slug: "gabes", name: "Gabès", ar: "قابس" },
  { slug: "medenine", name: "Médenine", ar: "مدنين" },
  { slug: "tataouine", name: "Tataouine", ar: "تطاوين" },
  { slug: "gafsa", name: "Gafsa", ar: "قفصة" },
  { slug: "tozeur", name: "Tozeur", ar: "توزر" },
  { slug: "kebili", name: "Kébili", ar: "قبلي" },
];

export default gouvernorats;

export function getGouvernorat(slug) {
  return gouvernorats.find((g) => g.slug === slug);
}

// Nom du gouvernorat dans la langue de la page.
export function gouvernoratName(g, lang) {
  if (!g) return "";
  return lang === "ar" ? g.ar : g.name;
}
