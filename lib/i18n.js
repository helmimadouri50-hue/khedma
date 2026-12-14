import fr from "@/dictionaries/fr";
import en from "@/dictionaries/en";

// Les langues du site. La première est la langue par défaut.
export const locales = ["fr", "en"];
export const defaultLocale = "fr";

const dictionaries = { fr, en };

// Vérifie qu'une langue est bien supportée (ex. dans l'adresse /fr/...).
export function hasLocale(lang) {
  return locales.includes(lang);
}

// Renvoie tous les textes de l'interface pour une langue.
export function getDictionary(lang) {
  return dictionaries[lang] ?? dictionaries[defaultLocale];
}

// Code de langue pour formater les dates et les nombres.
export function intlLocale(lang) {
  return lang === "en" ? "en-GB" : "fr-FR";
}
