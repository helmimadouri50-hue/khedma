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
      className="grid gap-1 rounded-[28px] border border-hairline bg-white p-2 shadow-[0_12px_40px_-12px_rgba(15,30,51,0.18)] sm:grid-cols-[1.2fr_1fr_auto] sm:rounded-full"
    >
      <label className="flex items-center gap-2.5 rounded-full px-4 py-1 focus-within:bg-ground">
        <Search className="size-5 shrink-0 text-slate-400" aria-hidden="true" />
        <span className="sr-only">{t.searchJob}</span>
        <input
          type="search"
          name="q"
          placeholder={t.searchJobPlaceholder}
          className="h-12 w-full bg-transparent text-[17px] text-ink placeholder:text-slate-400 focus:outline-none focus-visible:outline-none"
        />
      </label>
      <label className="flex items-center gap-2.5 rounded-full px-4 py-1 focus-within:bg-ground sm:border-s sm:border-hairline">
        <MapPin className="size-5 shrink-0 text-slate-400" aria-hidden="true" />
        <span className="sr-only">{t.searchPlace}</span>
        <select
          name="gouvernorat"
          defaultValue=""
          className="h-12 w-full cursor-pointer bg-transparent text-[17px] text-ink focus:outline-none focus-visible:outline-none"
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
        className="h-12 rounded-full bg-brand-600 px-7 text-[17px] font-semibold text-white transition-colors hover:bg-brand-700"
      >
        {t.search}
      </button>
    </form>
  );
}
