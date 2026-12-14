import { BadgeCheck, GraduationCap, Sparkle, Zap } from "lucide-react";
import { isNew } from "@/lib/offres";

// Petites étiquettes en haut d'une carte : Urgent, Nouveau, Vérifiée, Étudiants.
export default function Badges({ offre, dict, now, showStudents = false }) {
  const t = dict.card;
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {offre.urgent && (
        <li className="inline-flex items-center gap-1 rounded-full bg-sun-500 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-brand-950">
          <Zap className="size-3.5" aria-hidden="true" />
          {t.urgent}
        </li>
      )}
      {isNew(offre, now) && (
        <li className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-800">
          <Sparkle className="size-3.5" aria-hidden="true" />
          {t.new}
        </li>
      )}
      <li className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
        <BadgeCheck className="size-3.5" aria-hidden="true" />
        {t.verified}
      </li>
      {showStudents && offre.etudiants && (
        <li className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-800">
          <GraduationCap className="size-3.5" aria-hidden="true" />
          {t.students}
        </li>
      )}
    </ul>
  );
}
