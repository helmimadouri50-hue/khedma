"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin, createAuthClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/supabase/config";
import { addDays, todayInTunisia } from "@/lib/dates";

// --- Connexion / déconnexion ----------------------------------------------

export async function login(_prev, formData) {
  if (!hasSupabase) return { error: "La base Supabase n'est pas configurée (variables d'environnement)." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email et mot de passe obligatoires." };

  const supabase = await createAuthClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  // Même message dans tous les cas : on ne dit pas si l'email existe.
  if (error) return { error: "Email ou mot de passe incorrect." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "Ce compte n'a pas accès à l'espace admin." };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// --- Actions sur une annonce ----------------------------------------------
// Chaque bouton envoie { id, op }. On n'accepte que les opérations de cette liste.

function changes(op) {
  const today = todayInTunisia();
  switch (op) {
    case "valider":
      return { statut: "active", publie_le: new Date().toISOString() };
    case "refuser":
      return { statut: "refusee" };
    case "pourvue":
      return { statut: "pourvue" };
    case "archiver":
      return { statut: "archivee" };
    case "remettre":
      return { statut: "active" };
    case "prolonger":
      return { statut: "active", date_expiration: addDays(today, 7) };
    default:
      return null;
  }
}

const MESSAGES = {
  valider: "publiée sur le site",
  refuser: "refusée",
  pourvue: "marquée « pourvue »",
  archiver: "archivée",
  remettre: "remise en ligne",
  prolonger: "prolongée de 7 jours",
};

export async function changerStatut(formData) {
  const id = String(formData.get("id") ?? "");
  const op = String(formData.get("op") ?? "");
  const vue = String(formData.get("vue") ?? "attente");
  const update = changes(op);
  if (!/^KH-\d{4,}$/.test(id) || !update) redirect("/admin");

  // On revérifie l'admin à chaque action (la RLS le fait aussi dans la base).
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) redirect("/admin/login");

  const { error } = await supabase.from("offres").update(update).eq("id", id);
  // Les pages du site sont mises en cache : on leur demande de se recalculer.
  revalidatePath("/", "layout");

  const params = new URLSearchParams({ vue });
  params.set("msg", error ? `Erreur : ${error.message}` : `${id} ${MESSAGES[op]}.`);
  redirect(`/admin?${params}`);
}
