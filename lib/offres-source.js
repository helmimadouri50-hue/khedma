import "server-only";
import { cache } from "react";
import exemples from "@/data/offres";
import { hasSupabase } from "./supabase/config";
import { createPublicClient } from "./supabase/server";

// Une ligne de la base (snake_case) -> le même objet qu'avant dans data/offres.js.
// Comme ça, tous les composants restent inchangés.
export function rowToOffre(r) {
  return {
    id: r.id,
    slug: r.slug,
    titre: r.titre,
    categorie: r.categorie,
    type: r.type,
    gouvernorat: r.gouvernorat,
    ville: r.ville,
    ...(r.lat != null && r.lng != null ? { position: { lat: r.lat, lng: r.lng } } : {}),
    salaire: { montant: Number(r.salaire_montant), unite: r.salaire_unite },
    duree: { valeur: r.duree_valeur, unite: r.duree_unite },
    dateDebut: r.date_debut,
    heureDebut: r.heure_debut ?? "",
    dateExpiration: r.date_expiration,
    description: r.description,
    employeur: r.employeur,
    telephone: r.telephone,
    whatsapp: r.whatsapp,
    avantages: r.avantages ?? [],
    etudiants: r.etudiants,
    urgent: r.urgent,
    statut: r.statut,
    publieLe: r.publie_le ?? r.cree_le,
  };
}

// Toutes les annonces publiques (actives ou pourvues).
// `cache` : si plusieurs composants la demandent pendant le même rendu, une seule requête.
export const loadOffres = cache(async () => {
  if (!hasSupabase) return exemples;
  const { data, error } = await createPublicClient()
    .from("offres")
    .select("*")
    .in("statut", ["active", "pourvue"])
    .order("publie_le", { ascending: false });
  if (error) {
    // On ne casse pas le site : on affiche une liste vide et on note l'erreur.
    console.error("Supabase offres :", error.message);
    return [];
  }
  return data.map(rowToOffre);
});
