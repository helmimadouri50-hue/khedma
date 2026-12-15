// Les deux valeurs viennent des variables d'environnement (.env.local et Vercel).
// La clé "publishable" (ou "anon") est faite pour être publique : la sécurité,
// c'est la RLS dans la base, pas le secret de cette clé.
// La clé "service_role" / "secret" ne doit JAMAIS apparaître dans ce projet.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Sans ces variables (ex. en local sans .env.local), le site lit data/offres.js.
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
