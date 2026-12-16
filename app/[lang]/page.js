import Link from "next/link";
import { BadgeCheck, CalendarClock, PhoneCall, Wallet } from "lucide-react";
import SearchBox from "@/components/home/SearchBox";
import HeroStar from "@/components/home/HeroStar";
import QuickFilters from "@/components/home/QuickFilters";
import CategoryGrid from "@/components/home/CategoryGrid";
import OffreGrid from "@/components/offres/OffreGrid";
import SectionHeader from "@/components/ui/SectionHeader";
import { getDictionary } from "@/lib/i18n";
import { countByCategorie, getActiveOffres, sortOffres } from "@/lib/offres";
import { loadOffres } from "@/lib/offres-source";

// La page est recalculée au plus toutes les heures :
// les annonces expirées disparaissent donc toutes seules.
export const revalidate = 300;

const trustIcons = [BadgeCheck, CalendarClock, Wallet, PhoneCall];

export default async function HomePage({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const t = dict.home;
  const now = new Date();

  const all = await loadOffres();
  const actives = getActiveOffres(all, now);
  const urgentes = actives.filter((o) => o.urgent).slice(0, 3);
  const nouvelles = sortOffres(actives.filter((o) => !o.urgent), "recent").slice(0, 6);

  return (
    <>
      {/* HERO : grand titre, la recherche, et l'étoile qui se dessine */}
      <section className="relative overflow-hidden border-b border-hairline bg-white">
        <HeroStar className="pointer-events-none absolute -end-20 -top-28 size-[280px] text-brand-200 sm:-end-16 sm:size-[380px] lg:-end-24 lg:top-1/2 lg:size-[600px] lg:-translate-y-1/2 lg:text-brand-300" />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pb-24 sm:pt-24">
          <h1 className="display max-w-3xl text-[44px] text-ink sm:text-7xl">
            {dict.hero.title} {dict.hero.titleAccent}
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-ink-soft sm:text-[22px]">{dict.hero.subtitle}</p>

          <div className="mt-10 max-w-3xl space-y-5">
            <SearchBox lang={lang} t={dict.hero} />
            <QuickFilters lang={lang} t={dict.quick} variant="light" />
          </div>

          <p className="mt-8 text-[15px] text-ink-soft">
            {dict.hero.employerCta}{" "}
            <Link href={`/${lang}/publier`} className="font-semibold text-brand-600 hover:underline">
              {dict.hero.employerLink}
            </Link>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-5 py-20 sm:space-y-32 sm:py-28">
        {/* OFFRES URGENTES */}
        {urgentes.length > 0 && (
          <section aria-labelledby="urgent-title">
            <SectionHeader
              title={<span id="urgent-title">{t.urgentTitle}</span>}
              subtitle={t.urgentSubtitle}
              link={{ href: `/${lang}/offres?urgent=1`, label: t.seeAll }}
            />
            <OffreGrid offres={urgentes} lang={lang} dict={dict} now={now} />
          </section>
        )}

        {/* NOUVELLES OFFRES */}
        <section aria-labelledby="latest-title">
          <SectionHeader
            title={<span id="latest-title">{t.latestTitle}</span>}
            subtitle={t.latestSubtitle}
            link={{ href: `/${lang}/offres`, label: t.seeAll }}
          />
          <OffreGrid offres={nouvelles} lang={lang} dict={dict} now={now} />
        </section>

        {/* CATÉGORIES */}
        <section aria-labelledby="categories-title">
          <SectionHeader title={<span id="categories-title">{t.categoriesTitle}</span>} />
          <CategoryGrid lang={lang} counts={countByCategorie(all, now)} countLabel={dict.categoriesPage.count} />
        </section>

        {/* COMMENT ÇA MARCHE */}
        <section aria-labelledby="how-title">
          <SectionHeader title={<span id="how-title">{t.howTitle}</span>} />
          <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
            {[
              { title: t.howCandidate, steps: t.howCandidateSteps },
              { title: t.howEmployer, steps: t.howEmployerSteps },
            ].map((col) => (
              <div key={col.title}>
                <h3 className="mb-6 text-xl font-bold text-ink">{col.title}</h3>
                <ol className="space-y-6 border-s border-hairline ps-6">
                  {col.steps.map((step, i) => (
                    <li key={step.title}>
                      <p className="text-sm font-semibold tabular-nums text-brand-600">{i + 1}</p>
                      <p className="text-lg font-bold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-ink-soft">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* POURQUOI KHEDMA */}
        <section aria-labelledby="trust-title">
          <SectionHeader title={<span id="trust-title">{t.trustTitle}</span>} />
          <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {t.trust.map((item, i) => {
              const Icon = trustIcons[i];
              return (
                <li key={item.title}>
                  <Icon className="mb-4 size-7 text-brand-600" strokeWidth={1.6} aria-hidden="true" />
                  <p className="text-lg font-bold text-ink">{item.title}</p>
                  <p className="mt-1 text-ink-soft">{item.text}</p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* APPEL AUX EMPLOYEURS : le seul moment sombre de la page */}
        <section className="relative overflow-hidden rounded-[32px] bg-ink px-7 py-14 text-white sm:px-14 sm:py-20">
          <HeroStar className="pointer-events-none absolute -bottom-40 -end-32 size-[420px] text-white/15" />
          <div className="relative max-w-2xl">
            <h2 className="display text-4xl sm:text-5xl">{t.employerBoxTitle}</h2>
            <p className="mt-4 text-lg text-white/70">{t.employerBoxText}</p>
            <Link
              href={`/${lang}/publier`}
              className="mt-8 inline-flex h-12 items-center rounded-full bg-white px-7 text-base font-bold text-ink transition-colors hover:bg-brand-50"
            >
              {dict.nav.publish}
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
