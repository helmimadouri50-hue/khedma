import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import OffreGrid from "@/components/offres/OffreGrid";
import CategoryIcon from "@/components/ui/CategoryIcon";
import categories, { getCategorie } from "@/data/categories";
import { getDictionary, locales } from "@/lib/i18n";
import { getActiveOffres } from "@/lib/offres";
import { loadOffres } from "@/lib/offres-source";

export const revalidate = 300;

export function generateStaticParams() {
  return locales.flatMap((lang) => categories.map((c) => ({ lang, slug: c.slug })));
}

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const categorie = getCategorie(slug);
  return categorie ? { title: categorie.name[lang] } : {};
}

export default async function CategoriePage({ params }) {
  const { lang, slug } = await params;
  const categorie = getCategorie(slug);
  if (!categorie) notFound();

  const dict = getDictionary(lang);
  const t = dict.categoriesPage;
  const now = new Date();
  const offres = getActiveOffres(await loadOffres(), now).filter((o) => o.categorie === slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link
        href={`/${lang}/categories`}
        className="mb-5 inline-flex items-center gap-1.5 rounded-lg text-[15px] font-bold text-brand-700 hover:text-brand-900"
      >
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
        {t.title}
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <CategoryIcon name={categorie.icon} className="size-7" />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{categorie.name[lang]}</h1>
            <p className="text-slate-600">{t.count(offres.length)}</p>
          </div>
        </div>
        <Link
          href={`/${lang}/offres?categorie=${slug}`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-700 hover:bg-slate-50"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          {t.refine}
        </Link>
      </div>

      {offres.length > 0 ? (
        <OffreGrid offres={offres} lang={lang} dict={dict} now={now} />
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-slate-600">
          {t.empty}
        </p>
      )}
    </div>
  );
}
