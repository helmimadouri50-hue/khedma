"use client";

import { useRouter } from "next/navigation";
import { offresHref } from "@/lib/offres";

// Liste déroulante "Trier" : change le paramètre ?tri= dans l'adresse.
export default function SortSelect({ lang, filters, t }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
      {t.sort}
      <select
        value={filters.tri}
        onChange={(e) => router.push(offresHref(lang, filters, { tri: e.target.value }), { scroll: false })}
        className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-semibold text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
      >
        <option value="recent">{t.sortOptions.recent}</option>
        <option value="urgent">{t.sortOptions.urgent}</option>
        <option value="salary">{t.sortOptions.salary}</option>
      </select>
    </label>
  );
}
