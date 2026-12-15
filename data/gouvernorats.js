// Les 24 gouvernorats de Tunisie.
// `slug` sert dans les adresses (ex. /fr/offres?gouvernorat=sousse).
// `name` est utilisé en français et en anglais, `ar` en arabe.
// `lat` / `lng` : position approximative du chef-lieu (pour la distance quand une annonce n'a pas de position).
const gouvernorats = [
  { slug: "tunis", name: "Tunis", ar: "تونس", lat: 36.806, lng: 10.181 },
  { slug: "ariana", name: "Ariana", ar: "أريانة", lat: 36.862, lng: 10.195 },
  { slug: "ben-arous", name: "Ben Arous", ar: "بن عروس", lat: 36.754, lng: 10.218 },
  { slug: "manouba", name: "Manouba", ar: "منوبة", lat: 36.808, lng: 10.097 },
  { slug: "nabeul", name: "Nabeul", ar: "نابل", lat: 36.456, lng: 10.736 },
  { slug: "zaghouan", name: "Zaghouan", ar: "زغوان", lat: 36.403, lng: 10.143 },
  { slug: "bizerte", name: "Bizerte", ar: "بنزرت", lat: 37.274, lng: 9.874 },
  { slug: "beja", name: "Béja", ar: "باجة", lat: 36.726, lng: 9.182 },
  { slug: "jendouba", name: "Jendouba", ar: "جندوبة", lat: 36.501, lng: 8.78 },
  { slug: "le-kef", name: "Le Kef", ar: "الكاف", lat: 36.175, lng: 8.705 },
  { slug: "siliana", name: "Siliana", ar: "سليانة", lat: 36.085, lng: 9.371 },
  { slug: "sousse", name: "Sousse", ar: "سوسة", lat: 35.826, lng: 10.636 },
  { slug: "monastir", name: "Monastir", ar: "المنستير", lat: 35.778, lng: 10.826 },
  { slug: "mahdia", name: "Mahdia", ar: "المهدية", lat: 35.504, lng: 11.062 },
  { slug: "sfax", name: "Sfax", ar: "صفاقس", lat: 34.74, lng: 10.76 },
  { slug: "kairouan", name: "Kairouan", ar: "القيروان", lat: 35.678, lng: 10.096 },
  { slug: "kasserine", name: "Kasserine", ar: "القصرين", lat: 35.168, lng: 8.836 },
  { slug: "sidi-bouzid", name: "Sidi Bouzid", ar: "سيدي بوزيد", lat: 35.038, lng: 9.484 },
  { slug: "gabes", name: "Gabès", ar: "قابس", lat: 33.881, lng: 10.098 },
  { slug: "medenine", name: "Médenine", ar: "مدنين", lat: 33.354, lng: 10.505 },
  { slug: "tataouine", name: "Tataouine", ar: "تطاوين", lat: 32.929, lng: 10.451 },
  { slug: "gafsa", name: "Gafsa", ar: "قفصة", lat: 34.425, lng: 8.784 },
  { slug: "tozeur", name: "Tozeur", ar: "توزر", lat: 33.92, lng: 8.134 },
  { slug: "kebili", name: "Kébili", ar: "قبلي", lat: 33.704, lng: 8.969 },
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
