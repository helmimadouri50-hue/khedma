import Link from "next/link";
import { SearchX } from "lucide-react";
import ActiveFilters from "@/components/offres/ActiveFilters";
import FiltersPanel from "@/components/offres/FiltersPanel";
import OffresResults from "@/components/offres/OffresResults";
import SortSelect from "@/components/offres/SortSelect";
import { getDictionary } from "@/lib/i18n";
import {
  countActiveFilters,
  filterOffres,
  getActiveOffres,
  offresHref,
  parseFilters,
  sortOffres,
} from "@/lib/offres";
import { loadOffres } from "@/lib/offres-source";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { title: getDictionary(lang).offers.title };
}

// `params` et `searchParams` sont des Promises : on les attend avec `await`.
// Exemple : /fr/offres?gouvernorat=sousse&urgent=1
//   -> lang = "fr", searchParams = { gouvernorat: "sousse", urgent: "1" }
export default async function OffresPage({ params, searchParams }) {
  const { lang } = await params;
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const dict = getDictionary(lang);
  const t = dict.offers;
  const now = new Date();

  const results = sortOffres(filterOffres(getActiveOffres(await loadOffres(), now), filters, now), filters.tri);
  const activeCount = countActiveFilters(filters);

  // Les Client Components ne peuvent recevoir que des données simples (pas de fonctions).
  const { results: _resultsFn, ...offersTexts } = t;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t.title}</h1>
          <p className="mt-1 text-slate-600" aria-live="polite">
            {t.results(results.length)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SortSelect lang={lang} filters={filters} t={offersTexts} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="lg:row-span-2">
          {/* `key` : quand l'adresse change, le formulaire est recréé avec les nouvelles valeurs. */}
          <FiltersPanel
            key={offresHref(lang, filters)}
            lang={lang}
            filters={filters}
            activeCount={activeCount}
            t={offersTexts}
            labels={{
              close: dict.nav.close,
              allTunisia: dict.hero.allTunisia,
              types: dict.types,
              perks: dict.perks,
              quick: dict.quick,
              currency: dict.currency,
              perDay: dict.salaryUnits.jour,
            }}
          />
        </aside>

        <section className="min-w-0 space-y-4" aria-label={t.results(results.length)}>
          <ActiveFilters lang={lang} filters={filters} dict={dict} />

          {results.length > 0 ? (
            <OffresResults
              offres={results}
              lang={lang}
              nowIso={now.toISOString()}
              autoNear={sp.proche === "1"}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <SearchX className="mx-auto mb-3 size-10 text-slate-400" aria-hidden="true" />
              <p className="text-lg font-bold text-slate-900">{t.noResultsTitle}</p>
              <p className="mt-1 text-slate-600">{t.noResultsText}</p>
              <Link
                href={`/${lang}/offres`}
                className="mt-5 inline-flex rounded-xl bg-brand-600 px-5 py-3 font-bold text-white hover:bg-brand-700"
              >
                {t.clearAll}
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
