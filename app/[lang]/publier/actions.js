"use server";

import { hasSupabase } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/server";
import { schemas, toTunisianNumber } from "@/lib/publier";
import { hasLocale } from "@/lib/i18n";

// Server Action : appelée par le formulaire, mais exécutée sur le serveur.
// Elle revérifie les champs, puis enregistre l'annonce "en attente" dans Supabase.
// Réponse : { ok: true, id: "KH-0013" } ou { ok: false, code: "..." }
export async function soumettreAnnonce(lang, values, position) {
  if (!hasSupabase) return { ok: false, code: "no_db" };
  if (!hasLocale(lang)) return { ok: false, code: "invalid" };

  let v;
  try {
    v = await schemas[lang].validate(values, { abortEarly: true, stripUnknown: true });
  } catch {
    return { ok: false, code: "invalid" };
  }

  const telephone = toTunisianNumber(v.telephone);
  const lat = Number(position?.lat);
  const lng = Number(position?.lng);
  const hasPosition = Number.isFinite(lat) && Number.isFinite(lng);

  const { data, error } = await createPublicClient().rpc("soumettre_offre", {
    p: {
      titre: v.titre,
      categorie: v.categorie,
      type: v.type,
      gouvernorat: v.gouvernorat,
      ville: v.ville,
      lat: hasPosition ? lat : null,
      lng: hasPosition ? lng : null,
      salaire_montant: v.salaire,
      salaire_unite: v.salaireUnite,
      duree_valeur: v.dureeValeur,
      duree_unite: v.dureeUnite,
      date_debut: v.dateDebut,
      heure_debut: v.heureDebut || null,
      description: v.description,
      employeur: v.employeur,
      telephone,
      whatsapp: v.whatsappSame ? telephone : null,
      avantages: v.avantages ?? [],
      etudiants: Boolean(v.etudiants),
      urgent: Boolean(v.urgent),
    },
  });

  if (error) {
    console.error("soumettre_offre :", error.message);
    return { ok: false, code: error.message.includes("trop_d_annonces") ? "busy" : "error" };
  }
  return { ok: true, id: data };
}
