import Link from "next/link";
import { ChevronRight } from "lucide-react";

// Titre de section : grand et serré, avec un lien discret "Voir tout" à droite.
export default function SectionHeader({ title, subtitle, link }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div className="max-w-2xl">
        <h2 className="display text-[34px] text-ink sm:text-5xl">{title}</h2>
        {subtitle && <p className="mt-3 text-lg text-ink-soft">{subtitle}</p>}
      </div>
      {link && (
        <Link
          href={link.href}
          className="inline-flex items-center gap-0.5 rounded-lg text-[17px] font-semibold text-brand-600 hover:underline"
        >
          {link.label}
          <ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
