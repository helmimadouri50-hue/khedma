import Link from "next/link";
import categories from "@/data/categories";
import CategoryIcon from "@/components/ui/CategoryIcon";

// Grille des catégories avec le nombre d'offres actives dans chacune.
export default function CategoryGrid({ lang, counts, countLabel }) {
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-hairline bg-hairline sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/${lang}/categories/${c.slug}`}
            className="group flex h-full flex-col gap-4 bg-white p-5 transition-colors hover:bg-ground sm:p-6"
          >
            <span className="text-brand-600">
              <CategoryIcon name={c.icon} />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-bold leading-snug text-ink sm:text-[17px]">
                {c.name[lang]}
              </span>
              <span className="text-sm text-ink-soft">{countLabel(counts[c.slug] ?? 0)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
