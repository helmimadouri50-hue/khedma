import { MapPin, Search } from "lucide-react";
import gouvernorats, { gouvernoratName } from "@/data/gouvernorats";

// Formulaire de recherche de l'accueil.
// C'est un simple formulaire HTML en GET : en cliquant sur "Rechercher",
// le navigateur va à /fr/offres?q=serveur&gouvernorat=sousse.
// Pas besoin de JavaScript ni de useState !
export default function SearchBox({ lang, t }) {
  return (
    <form
      action={`/${lang}/offres`}
      method="get"
      role="search"
      className="grid gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-brand-950/20 sm:grid-cols-[1fr_1fr_auto]"
    >
      <label className="flex items-center gap-2 rounded-xl px-3 py-1 focus-within:ring-2 focus-within:ring-brand-500">
        <Search className="size-5 shrink-0 text-slate-400" aria-hidden="true" />
        <span className="sr-only">{t.searchJob}</span>
        <input
          type="search"
          name="q"
          placeholder={t.searchJobPlaceholder}
          className="h-12 w-full bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />
      </label>
      <label className="flex items-center gap-2 rounded-xl px-3 py-1 focus-within:ring-2 focus-within:ring-brand-500 sm:border-s sm:border-slate-200">
        <MapPin className="size-5 shrink-0 text-slate-400" aria-hidden="true" />
        <span className="sr-only">{t.searchPlace}</span>
        <select
          name="gouvernorat"
          defaultValue=""
          className="h-12 w-full cursor-pointer bg-transparent text-base text-slate-900 focus:outline-none"
        >
          <option value="">{t.allTunisia}</option>
          {gouvernorats.map((g) => (
            <option key={g.slug} value={g.slug}>
              {gouvernoratName(g, lang)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="h-12 rounded-xl bg-brand-600 px-6 text-base font-bold text-white transition-colors hover:bg-brand-700"
      >
        {t.search}
      </button>
    </form>
  );
}
