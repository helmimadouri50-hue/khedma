import { redirect } from "next/navigation";
import { LogoMark } from "@/components/ui/Logo";
import LoginForm from "@/components/admin/LoginForm";
import { hasSupabase } from "@/lib/supabase/config";
import { getAdmin } from "@/lib/supabase/server";

// Toujours calculée à la demande : elle dépend de la personne connectée.
export const dynamic = "force-dynamic";

export const metadata = { title: "Connexion" };

export default async function LoginPage() {
  // Déjà connecté en admin ? On va directement au tableau de bord.
  if (hasSupabase) {
    const { isAdmin } = await getAdmin();
    if (isAdmin) redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <LogoMark className="size-10" />
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Espace admin</h1>
            <p className="text-sm text-slate-600">Réservé à l&apos;administrateur de Khedma.</p>
          </div>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
