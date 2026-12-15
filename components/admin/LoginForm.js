"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { login } from "@/app/admin/actions";

// useActionState : appelle la Server Action `login` et garde sa réponse ({ error }).
export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, null);
  const input =
    "h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200";

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-bold text-slate-700">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-bold text-slate-700">Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 font-bold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <LogIn className="size-5" aria-hidden="true" />}
        Se connecter
      </button>
    </form>
  );
}
