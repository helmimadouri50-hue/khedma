"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import gouvernorats, { gouvernoratName } from "@/data/gouvernorats";
import categories from "@/data/categories";
import { PERKS, SALARY_STEPS, TYPES } from "@/lib/offres";

// Panneau de filtres.
// - Sur ordinateur : une colonne à gauche, toujours visible.
// - Sur mobile : un bouton "Filtres (2)" qui ouvre un panneau par le bas.
//
// Le formulaire fonctionne même sans JavaScript (GET classique).
// Avec JavaScript, on intercepte l'envoi pour naviguer sans recharger la page,
// et on applique chaque changement immédiatement.
export default function FiltersPanel({ lang, filters, activeCount, t, labels }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const closeButton = useRef(null);

  // Quand le panneau mobile est ouvert : touche Échap pour fermer,
  // focus sur le bouton "Fermer", et la page derrière ne défile plus.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  function applyForm(form) {
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const key of ["q", "gouvernorat", "categorie", "type", "salaireMin", "tri"]) {
      const value = data.get(key);
      if (value && !(key === "tri" && value === "recent")) params.set(key, value);
    }
    const perks = data.getAll("avantages");
    if (perks.length) params.set("avantages", perks.join(","));
    for (const key of ["urgent", "aujourdhui", "unJour", "etudiants"]) {
      if (data.get(key)) params.set(key, "1");
    }
    const query = params.toString();
    router.push(`/${lang}/offres${query ? `?${query}` : ""}`, { scroll: false });
  }

  function handleSubmit(event) {
    event.preventDefault();
    applyForm(event.currentTarget);
    setOpen(false);
  }

  function handleChange(event) {
    // Le champ texte est appliqué quand on valide (Entrée), pas à chaque lettre.
    if (event.target.name === "q") return;
    // Sur mobile, on attend le bouton "Afficher les offres" pour ne pas fermer le panneau.
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    applyForm(event.currentTarget);
  }

  const fieldClass =
    "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-bold text-slate-800 lg:hidden"
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {t.filters}
        {activeCount > 0 && (
          <span className="rounded-full bg-brand-600 px-2 text-xs font-bold leading-5 text-white">{activeCount}</span>
        )}
      </button>

      <div
        role={open ? "dialog" : undefined}
        aria-modal={open ? "true" : undefined}
        aria-labelledby="filters-title"
        className={`fixed inset-0 z-50 items-end bg-slate-950/50 lg:static lg:z-auto lg:block lg:bg-transparent ${
          open ? "flex" : "hidden"
        }`}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
      >
        <form
          id="filters-form"
          action={`/${lang}/offres`}
          method="get"
          onSubmit={handleSubmit}
          onChange={handleChange}
          aria-label={t.filters}
          className="max-h-[88vh] w-full space-y-5 overflow-y-auto rounded-t-3xl bg-white p-5 lg:max-h-none lg:rounded-2xl lg:border lg:border-slate-200"
        >
          <div className="sticky -top-5 z-10 -mx-5 -mt-5 flex items-center justify-between bg-white px-5 pb-2 pt-5 lg:static lg:m-0 lg:p-0">
            <h2 id="filters-title" className="text-lg font-extrabold text-slate-900">{t.filters}</h2>
            <button
              ref={closeButton}
              type="button"
              onClick={() => setOpen(false)}
              aria-label={labels.close}
              className="flex size-10 items-center justify-center rounded-xl hover:bg-slate-100 lg:hidden"
            >
              <X className="size-5" />
            </button>
          </div>

          <input type="hidden" name="tri" value={filters.tri} />

          <div className="space-y-1.5">
            <label htmlFor="f-q" className="text-sm font-bold text-slate-700">{t.keyword}</label>
            <div className="flex gap-2">
              <input id="f-q" name="q" type="search" defaultValue={filters.q} className={fieldClass} />
              <button
                type="submit"
                aria-label={t.applyKeyword}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white hover:bg-brand-700"
              >
                <Search className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="f-gouvernorat" className="text-sm font-bold text-slate-700">{t.gouvernorat}</label>
            <select id="f-gouvernorat" name="gouvernorat" defaultValue={filters.gouvernorat} className={fieldClass}>
              <option value="">{labels.allTunisia}</option>
              {gouvernorats.map((g) => (
                <option key={g.slug} value={g.slug}>{gouvernoratName(g, lang)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="f-categorie" className="text-sm font-bold text-slate-700">{t.category}</label>
            <select id="f-categorie" name="categorie" defaultValue={filters.categorie} className={fieldClass}>
              <option value="">{t.allCategories}</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name[lang]}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="f-type" className="text-sm font-bold text-slate-700">{t.type}</label>
            <select id="f-type" name="type" defaultValue={filters.type} className={fieldClass}>
              <option value="">{t.allTypes}</option>
              {TYPES.map((type) => (
                <option key={type} value={type}>{labels.types[type]}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="f-salaire" className="text-sm font-bold text-slate-700">{t.minSalary}</label>
            <select
              id="f-salaire"
              name="salaireMin"
              defaultValue={filters.salaireMin || ""}
              aria-describedby="f-salaire-hint"
              className={fieldClass}
            >
              <option value="">{t.anySalary}</option>
              {SALARY_STEPS.map((s) => (
                <option key={s} value={s}>
                  {s} {labels.currency} {labels.perDay}
                </option>
              ))}
            </select>
            <p id="f-salaire-hint" className="text-xs text-slate-500">{t.minSalaryHint}</p>
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-bold text-slate-700">{t.perks}</legend>
            {PERKS.map((perk) => (
              <label key={perk} className="flex cursor-pointer items-center gap-3 text-[15px] text-slate-800">
                <input
                  type="checkbox"
                  name="avantages"
                  value={perk}
                  defaultChecked={filters.avantages.includes(perk)}
                  className="size-5 rounded accent-brand-600"
                />
                {labels.perks[perk]}
              </label>
            ))}
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="mb-1.5 text-sm font-bold text-slate-700">{t.options}</legend>
            {[
              ["urgent", labels.quick.urgent],
              ["aujourdhui", labels.quick.today],
              ["unJour", labels.quick.oneDay],
              ["etudiants", labels.quick.students],
            ].map(([name, label]) => (
              <label key={name} className="flex cursor-pointer items-center gap-3 text-[15px] text-slate-800">
                <input
                  type="checkbox"
                  name={name}
                  value="1"
                  defaultChecked={filters[name]}
                  className="size-5 rounded accent-brand-600"
                />
                {label}
              </label>
            ))}
          </fieldset>

          <div className="sticky -bottom-5 -mx-5 -mb-5 flex gap-2 border-t border-slate-100 bg-white p-4 lg:static lg:m-0 lg:border-0 lg:p-0">
            <a
              href={`/${lang}/offres`}
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                router.push(`/${lang}/offres`, { scroll: false });
              }}
              className="flex h-12 items-center justify-center rounded-xl px-4 text-[15px] font-bold text-slate-600 hover:bg-slate-100"
            >
              {t.clearAll}
            </a>
            <button
              type="submit"
              className="h-12 flex-1 rounded-xl bg-brand-600 px-4 text-[15px] font-bold text-white hover:bg-brand-700 lg:hidden"
            >
              {t.apply}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
