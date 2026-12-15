import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./config";

// Client "public" : pour lire les annonces publiées.
// Il ne lit pas les cookies, donc les pages du site restent rapides (mises en cache).
export function createPublicClient() {
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Client "connecté" : pour l'espace admin.
// Il lit la session de l'admin dans les cookies du navigateur.
export async function createAuthClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        // Dans une page (Server Component), on ne peut pas écrire de cookies :
        // le proxy s'en charge. Dans une Server Action, ça marche.
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {}
      },
    },
  });
}

// Renvoie l'utilisateur connecté s'il est admin, sinon null.
// getUser() vérifie la session auprès de Supabase (on ne fait pas confiance au cookie seul).
export async function getAdmin() {
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return { supabase, user: null, isAdmin: false };
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return { supabase, user: data.user, isAdmin: Boolean(isAdmin) };
}
