import fr from "@/dictionaries/fr";
import en from "@/dictionaries/en";
import ar from "@/dictionaries/ar";

import { defaultLocale, locales } from "./locales";

export { defaultLocale, localeNames, locales } from "./locales";

const dictionaries = { fr, en, ar };

// Vérifie qu'une langue est bien supportée (ex. dans l'adresse /fr/...).
export function hasLocale(lang) {
  return locales.includes(lang);
}

// Renvoie tous les textes de l'interface pour une langue.
export function getDictionary(lang) {
  return dictionaries[lang] ?? dictionaries[defaultLocale];
}

// Code de langue pour formater les dates et les nombres.
// "ar-TN-u-nu-latn" : arabe de Tunisie, avec les chiffres 0-9 utilisés en Tunisie.
export function intlLocale(lang) {
  if (lang === "en") return "en-GB";
  if (lang === "ar") return "ar-TN-u-nu-latn";
  return "fr-FR";
}

// Sens de lecture : l'arabe s'écrit de droite à gauche (rtl).
export function getDirection(lang) {
  return lang === "ar" ? "rtl" : "ltr";
}
