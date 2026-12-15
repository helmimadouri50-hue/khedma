import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, Megaphone, PhoneCall, Wallet } from "lucide-react";
import SearchBox from "@/components/home/SearchBox";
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
      {/* HERO */}
      <section className="bg-zellij relative overflow-hidden bg-brand-800 text-white">
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:pb-16 sm:pt-16">
          <p className="mb-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-brand-100">
            {dict.hero.eyebrow}
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight rtl:leading-[1.35] sm:text-6xl">
            {dict.hero.title} <span className="text-sun-400">{dict.hero.titleAccent}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-brand-100 sm:text-xl">{dict.hero.subtitle}</p>

          <div className="mt-8 max-w-4xl space-y-4">
            <SearchBox lang={lang} t={dict.hero} />
            <QuickFilters lang={lang} t={dict.quick} />
          </div>

          <p className="mt-6 text-brand-100">
            {dict.hero.employerCta}{" "}
            <Link href={`/${lang}/publier`} className="font-bold text-sun-300 underline-offset-4 hover:underline">
              {dict.hero.employerLink}
              <ArrowRight className="ms-1 inline size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-12">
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
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { title: t.howCandidate, steps: t.howCandidateSteps, accent: "bg-brand-600 text-white" },
              { title: t.howEmployer, steps: t.howEmployerSteps, accent: "bg-sun-500 text-brand-950" },
            ].map((col) => (
              <div key={col.title} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <h3 className="mb-4 text-lg font-bold text-slate-900">{col.title}</h3>
                <ol className="space-y-4">
                  {col.steps.map((step, i) => (
                    <li key={step.title} className="flex gap-3">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${col.accent}`}
                      >
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-bold text-slate-900">{step.title}</p>
                        <p className="text-[15px] text-slate-600">{step.text}</p>
                      </div>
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
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.trust.map((item, i) => {
              const Icon = trustIcons[i];
              return (
                <li key={item.title} className="rounded-2xl bg-brand-50 p-5">
                  <Icon className="mb-3 size-7 text-brand-600" aria-hidden="true" />
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="text-[15px] text-slate-600">{item.text}</p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* APPEL AUX EMPLOYEURS */}
        <section className="bg-zellij overflow-hidden rounded-3xl bg-brand-700 p-6 text-white sm:p-10">
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-extrabold sm:text-3xl">{t.employerBoxTitle}</h2>
              <p className="mt-2 text-brand-100">{t.employerBoxText}</p>
            </div>
            <Link
              href={`/${lang}/publier`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-sun-500 px-6 py-3.5 text-base font-extrabold text-brand-950 hover:bg-sun-400"
            >
              <Megaphone className="size-5" aria-hidden="true" />
              {dict.nav.publish}
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
