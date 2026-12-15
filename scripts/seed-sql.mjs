// Génère supabase/seed.sql à partir de data/offres.js (annonces d'exemple).
// Usage : node scripts/seed-sql.mjs > supabase/seed.sql
import offres from "../data/offres.js";
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const rows = offres.map((o) =>
  `(${[q(o.id), q(o.slug), q(o.titre), q(o.categorie), q(o.type), q(o.gouvernorat), q(o.ville),
    o.position?.lat ?? "null", o.position?.lng ?? "null", o.salaire.montant, q(o.salaire.unite),
    o.duree.valeur, q(o.duree.unite), q(o.dateDebut), q(o.heureDebut), q(o.dateExpiration),
    q(o.description), q(o.employeur), q(o.telephone), q(o.whatsapp),
    `array[${o.avantages.map(q).join(",")}]::text[]`, o.etudiants, o.urgent, q(o.statut), q(o.publieLe)].join(", ")})`
);
console.log(`-- Annonces d'exemple (numéros +216 00 xxx xxx inexistants). À supprimer avant le lancement public.
insert into public.offres (id, slug, titre, categorie, type, gouvernorat, ville, lat, lng,
  salaire_montant, salaire_unite, duree_valeur, duree_unite, date_debut, heure_debut, date_expiration,
  description, employeur, telephone, whatsapp, avantages, etudiants, urgent, statut, publie_le)
values
${rows.join(",\n")}
on conflict (id) do nothing;`);
