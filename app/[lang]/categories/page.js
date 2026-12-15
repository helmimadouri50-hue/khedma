import CategoryGrid from "@/components/home/CategoryGrid";
import { getDictionary } from "@/lib/i18n";
import { countByCategorie } from "@/lib/offres";
import { loadOffres } from "@/lib/offres-source";

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { title: getDictionary(lang).categoriesPage.title };
}

export default async function CategoriesPage({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const t = dict.categoriesPage;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{t.title}</h1>
      <p className="mb-6 mt-1 text-slate-600">{t.subtitle}</p>
      <CategoryGrid lang={lang} counts={countByCategorie(await loadOffres(), new Date())} countLabel={t.count} />
    </div>
  );
}
