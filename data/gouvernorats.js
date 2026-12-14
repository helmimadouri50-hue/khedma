// Les 24 gouvernorats de Tunisie.
// `slug` sert dans les adresses (ex. /fr/offres?gouvernorat=sousse).
const gouvernorats = [
  { slug: "tunis", name: "Tunis" },
  { slug: "ariana", name: "Ariana" },
  { slug: "ben-arous", name: "Ben Arous" },
  { slug: "manouba", name: "Manouba" },
  { slug: "nabeul", name: "Nabeul" },
  { slug: "zaghouan", name: "Zaghouan" },
  { slug: "bizerte", name: "Bizerte" },
  { slug: "beja", name: "Béja" },
  { slug: "jendouba", name: "Jendouba" },
  { slug: "le-kef", name: "Le Kef" },
  { slug: "siliana", name: "Siliana" },
  { slug: "sousse", name: "Sousse" },
  { slug: "monastir", name: "Monastir" },
  { slug: "mahdia", name: "Mahdia" },
  { slug: "sfax", name: "Sfax" },
  { slug: "kairouan", name: "Kairouan" },
  { slug: "kasserine", name: "Kasserine" },
  { slug: "sidi-bouzid", name: "Sidi Bouzid" },
  { slug: "gabes", name: "Gabès" },
  { slug: "medenine", name: "Médenine" },
  { slug: "tataouine", name: "Tataouine" },
  { slug: "gafsa", name: "Gafsa" },
  { slug: "tozeur", name: "Tozeur" },
  { slug: "kebili", name: "Kébili" },
];

export default gouvernorats;

export function getGouvernorat(slug) {
  return gouvernorats.find((g) => g.slug === slug);
}
