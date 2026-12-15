import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  Flag,
  Hash,
  MapPin,
  Navigation,
  ShieldAlert,
  Tag,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import Badges from "@/components/offres/Badges";
import ContactButtons from "@/components/offres/ContactButtons";
import OffreGrid from "@/components/offres/OffreGrid";
import PerkIcons from "@/components/offres/PerkIcons";
import ShareButton from "@/components/offres/ShareButton";
import OffresMap from "@/components/map/OffresMap";
import { getCategorie } from "@/data/categories";
import { getGouvernorat, gouvernoratName } from "@/data/gouvernorats";
import { site } from "@/data/site";
import { addDays, formatDay, formatHour, startLabel, timeAgo, todayInTunisia } from "@/lib/dates";
import { formatDuree, formatSalaire, listSeparator } from "@/lib/format";
import { getDictionary, locales } from "@/lib/i18n";
import { getSimilarOffres, getStatus } from "@/lib/offres";
import { loadOffres } from "@/lib/offres-source";
import { whatsappLink } from "@/lib/whatsapp";
import { directionsLink, offrePosition } from "@/lib/geo";

// Recalcul au plus toutes les heures (pour le statut "expirée").
export const revalidate = 300;

// Prépare une page pour chaque annonce, dans chaque langue, au moment du build.
export async function generateStaticParams() {
  const all = await loadOffres();
  return locales.flatMap((lang) => all.map((o) => ({ lang, slug: o.slug })));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const offre = (await loadOffres()).find((o) => o.slug === slug);
  if (!offre) return {};
  const dict = getDictionary(lang);
  const description = `${formatSalaire(offre.salaire, dict, lang)} · ${offre.ville} · ${offre.description.slice(0, 120)}…`;
  return {
    title: `${offre.titre} – ${offre.ville}`,
    description,
    openGraph: { title: offre.titre, description },
  };
}

export default async function OffrePage({ params }) {
  // Le même bug que dans locatunisie, évité ici : on attend `params` avant de lire slug.
  const { lang, slug } = await params;
  const all = await loadOffres();
  const offre = all.find((o) => o.slug === slug);
  if (!offre) notFound();

  const dict = getDictionary(lang);
  const t = dict.detail;
  const now = new Date();
  const status = getStatus(offre, now);
  const categorie = getCategorie(offre.categorie);
  const gouvernorat = getGouvernorat(offre.gouvernorat);
  const similar = getSimilarOffres(all, offre, now);
  const isOpen = status === "active";
  const position = offrePosition(offre);

  // Début : la date exacte, et "Dès demain" en plus si c'est aujourd'hui ou demain.
  const today = todayInTunisia(now);
  const startDate = offre.heureDebut
    ? `${formatDay(offre.dateDebut, lang)}${listSeparator(lang)}${formatHour(offre.heureDebut, lang)}`
    : formatDay(offre.dateDebut, lang);
  const startSoon = offre.dateDebut === today || offre.dateDebut === addDays(today, 1);
  const startHint = startSoon ? startLabel(offre, dict.time, lang, now) : null;

  const facts = [
    { icon: Wallet, label: t.salary, value: formatSalaire(offre.salaire, dict, lang), strong: true, wide: true },
    {
      icon: MapPin,
      label: t.place,
      value: `${offre.ville}${listSeparator(lang)}${gouvernoratName(gouvernorat, lang)}`,
    },
    { icon: CalendarDays, label: t.start, value: startDate, sub: startHint, highlight: true },
    { icon: Clock, label: t.duration, value: formatDuree(offre.duree, dict), sub: dict.types[offre.type] },
    { icon: Tag, label: t.category, value: categorie?.name[lang] },
    { icon: Building2, label: t.employer, value: offre.employeur, wide: true },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 lg:pb-12">
      <Link
        href={`/${lang}/offres`}
        className="mb-5 inline-flex items-center gap-1.5 rounded-lg text-[15px] font-bold text-brand-700 hover:text-brand-900"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {t.back}
      </Link>

      {!isOpen && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-sun-300 bg-sun-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <TriangleAlert className="size-6 shrink-0 text-sun-700" aria-hidden="true" />
            <div>
              <p className="font-bold text-slate-900">{status === "pourvue" ? t.filledTitle : t.expiredTitle}</p>
              <p className="text-slate-700">{status === "pourvue" ? t.filledText : t.expiredText}</p>
            </div>
          </div>
          <Link
            href={`/${lang}/offres`}
            className="shrink-0 rounded-xl bg-brand-600 px-5 py-3 text-center font-bold text-white hover:bg-brand-700"
          >
            {t.seeActive}
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* COLONNE PRINCIPALE */}
        <article className="space-y-6">
          <header className="space-y-3">
            <Badges offre={offre} dict={dict} now={now} showStudents />
            {/* dir="auto" : le texte de l'employeur garde son sens de lecture (français dans la page arabe) */}
            <h1 dir="auto" className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              {offre.titre}
            </h1>
            <p className="text-slate-600">
              {offre.employeur} · {t.published} {timeAgo(offre.publieLe, dict.time, now)}
            </p>
          </header>

          <dl className="grid grid-cols-2 gap-3">
            {facts.map(({ icon: Icon, label, value, sub, strong, wide, highlight }) => (
              <div
                key={label}
                className={`flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 ${wide ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:flex">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm text-slate-500">{label}</dt>
                  <dd className={strong ? "text-xl font-extrabold text-brand-800" : "font-bold text-slate-900"}>
                    {value}
                  </dd>
                  {sub && (
                    <dd className={`text-sm ${highlight ? "font-bold text-sun-700" : "text-slate-600"}`}>{sub}</dd>
                  )}
                </div>
              </div>
            ))}
          </dl>

          {position && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">{dict.geo.workplace}</h2>
              <OffresMap
                single
                height={260}
                label={dict.geo.workplace}
                points={[
                  { id: offre.id, lat: position.lat, lng: position.lng, approx: position.approx, title: offre.titre },
                ]}
              />
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={directionsLink(position)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-brand-600 px-4 py-2.5 text-[15px] font-bold text-brand-700 hover:bg-brand-50"
                >
                  <Navigation className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                  {dict.geo.directions}
                </a>
                {position.approx && <p className="text-sm text-slate-500">{dict.geo.approx}</p>}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="mb-3 text-xl font-bold text-slate-900">{t.description}</h2>
            <p dir="auto" className="whitespace-pre-line text-[17px] leading-relaxed text-slate-700">
              {offre.description}
            </p>

            <h3 className="mb-2 mt-6 font-bold text-slate-900">{t.perks}</h3>
            {offre.avantages.length > 0 ? (
              <PerkIcons perks={offre.avantages} dict={dict} />
            ) : (
              <p className="text-slate-500">{t.noPerks}</p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Hash className="size-4" aria-hidden="true" />
                {t.reference}
                {lang === "en" ? ": " : " : "}
                {offre.id}
              </span>
              <span>{t.validUntil(formatDay(offre.dateExpiration, lang, { withWeekday: false }))}</span>
            </div>
          </section>

          <div className="flex flex-wrap gap-2">
            <ShareButton
              title={offre.titre}
              text={`${offre.titre} – ${offre.ville}`}
              label={t.share}
              copiedLabel={t.copied}
            />
            <a
              href={whatsappLink(site.adminWhatsapp, dict.whatsappMessages.report(offre))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[15px] font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <Flag className="size-4" aria-hidden="true" />
              {t.report}
            </a>
          </div>
        </article>

        {/* COLONNE DE CONTACT */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          {isOpen && (
            <div className="hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:block">
              <p className="text-lg font-bold text-slate-900">{t.contactTitle}</p>
              <p className="mb-4 mt-1 text-[15px] text-slate-600">{t.contactText}</p>
              <ContactButtons offre={offre} dict={dict} size="lg" className="flex-col" />
            </div>
          )}

          <div className="rounded-2xl bg-sun-50 p-5">
            <p className="mb-3 flex items-center gap-2 font-bold text-slate-900">
              <ShieldAlert className="size-5 text-sun-700" aria-hidden="true" />
              {t.safetyTitle}
            </p>
            <ul className="space-y-2 text-[15px] text-slate-700">
              {t.safety.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-sun-600" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-extrabold text-slate-900">{t.similar}</h2>
          <OffreGrid offres={similar} lang={lang} dict={dict} now={now} />
        </section>
      )}

      {/* Barre de contact fixée en bas de l'écran sur mobile */}
      {isOpen && (
        <div
          data-contact-bar
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:hidden"
        >
          <ContactButtons offre={offre} dict={dict} size="lg" className="mx-auto max-w-xl" />
        </div>
      )}
    </div>
  );
}
