import Link from "next/link";
import categories from "@/data/categories";
import CategoryIcon from "@/components/ui/CategoryIcon";

// Grille des catégories avec le nombre d'offres actives dans chacune.
export default function CategoryGrid({ lang, counts, countLabel }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/${lang}/categories/${c.slug}`}
            className="group flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 transition hover:border-brand-300 hover:shadow-sm sm:p-4"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
              <CategoryIcon name={c.icon} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-tight text-slate-900 sm:text-[15px]">
                {c.name[lang]}
              </span>
              <span className="text-xs text-slate-500">{countLabel(counts[c.slug] ?? 0)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
