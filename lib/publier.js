// Règles du formulaire "Publier une annonce".
// Ce fichier est utilisé à deux endroits :
// - dans le navigateur (PublierForm), pour afficher les erreurs tout de suite ;
// - sur le serveur (Server Action), pour revérifier : on ne fait jamais confiance au navigateur.
import * as yup from "yup";
import { todayInTunisia } from "@/lib/dates";
import { getDictionary, locales } from "@/lib/i18n";

export const TYPES = ["journalier", "hebdomadaire", "mensuel", "saisonnier"];
export const SALARY_UNITS = ["heure", "jour", "semaine", "mois", "forfait"];
export const DURATION_UNITS = ["jour", "semaine", "mois", "saison"];
export const PERKS = ["loge", "nourri", "transport"];

// Numéro tunisien : 8 chiffres qui commencent par 2 à 9,
// écrit avec ou sans +216 / 00216, avec ou sans espaces.
export function toTunisianNumber(value = "") {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00216")) digits = digits.slice(5);
  else if (digits.startsWith("216") && digits.length === 11) digits = digits.slice(3);
  return /^[2-9]\d{7}$/.test(digits) ? `+216${digits}` : null;
}

// Le schéma Yup décrit les règles de chaque champ.
// Il est créé avec les messages d'erreur de la langue choisie.
function buildSchema(e) {
  return yup.object({
    titre: yup.string().trim().required(e.required).min(5, e.titreMin).max(60, e.titreMax),
    categorie: yup.string().required(e.required),
    type: yup.string().required(e.required),
    description: yup.string().trim().required(e.required).min(20, e.descriptionMin).max(800, e.descriptionMax),
    gouvernorat: yup.string().required(e.required),
    ville: yup.string().trim().required(e.required),
    dateDebut: yup
      .string()
      .required(e.required)
      .test("not-past", e.dateDebut, (value) => !value || value >= todayInTunisia()),
    heureDebut: yup.string(),
    dureeValeur: yup
      .number()
      .typeError(e.dureeValeur)
      .required(e.dureeValeur)
      .integer(e.dureeValeur)
      .min(1, e.dureeValeur),
    dureeUnite: yup.string().required(e.required),
    salaire: yup.number().typeError(e.salaire).required(e.salaire).min(1, e.salaire).max(100000, e.salaire),
    salaireUnite: yup.string().required(e.required),
    avantages: yup.array().of(yup.string()),
    etudiants: yup.boolean(),
    urgent: yup.boolean(),
    employeur: yup.string().trim().required(e.required),
    telephone: yup
      .string()
      .required(e.required)
      .test("tn-phone", e.phone, (value) => Boolean(toTunisianNumber(value))),
    whatsappSame: yup.boolean(),
    consent: yup.boolean().oneOf([true], e.consent),
  });
}

// Un schéma par langue, créé une seule fois au chargement du fichier.
export const schemas = Object.fromEntries(
  locales.map((lang) => [lang, buildSchema(getDictionary(lang).publish.errors)])
);

