// Mise en forme des informations d'une annonce selon la langue.
import { intlLocale } from "./i18n";

// Virgule de séparation : "،" en arabe, "," sinon.
export function listSeparator(lang) {
  return lang === "ar" ? "، " : ", ";
}

// 1100 -> "1 100" (fr) ou "1,100" (en)
export function formatNumber(n, lang) {
  return new Intl.NumberFormat(intlLocale(lang)).format(n);
}

// { montant: 50, unite: "jour" } -> "50 DT / jour"
export function formatSalaire(salaire, dict, lang) {
  return `${formatNumber(salaire.montant, lang)} ${dict.currency} ${dict.salaryUnits[salaire.unite]}`;
}

// { valeur: 3, unite: "semaine" } -> "3 semaines"
export function formatDuree(duree, dict) {
  const [singular, plural] = dict.durationUnits[duree.unite];
  return `${duree.valeur} ${duree.valeur > 1 ? plural : singular}`;
}

// "+21620123456" -> "+216 20 123 456"
export function formatPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  const local = digits.startsWith("216") ? digits.slice(3) : digits;
  if (local.length !== 8) return phone;
  return `+216 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
}
