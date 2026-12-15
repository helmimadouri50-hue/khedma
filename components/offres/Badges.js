import { BadgeCheck, GraduationCap, Sparkle, Zap } from "lucide-react";
import { isNew } from "@/lib/offres";

// Petites étiquettes en haut d'une carte : Urgent, Nouveau, Vérifiée, Étudiants.
// "Vérifiée" n'est affichée que sur la page détail : toutes les annonces le sont.
export default function Badges({ offre, dict, now, showStudents = false, showVerified = false }) {
  const t = dict.card;
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {offre.urgent && (
        <li className="inline-flex items-center gap-1 rounded-full bg-sun-100 px-2.5 py-0.5 text-[13px] font-bold text-sun-800">
          <Zap className="size-3.5" aria-hidden="true" />
          {t.urgent}
        </li>
      )}
      {isNew(offre, now) && (
        <li className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[13px] font-semibold text-brand-700">
          <Sparkle className="size-3.5" aria-hidden="true" />
          {t.new}
        </li>
      )}
      {showVerified && (
        <li className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[13px] font-semibold text-emerald-800">
          <BadgeCheck className="size-3.5" aria-hidden="true" />
          {t.verified}
        </li>
      )}
      {showStudents && offre.etudiants && (
        <li className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-[13px] font-semibold text-violet-800">
          <GraduationCap className="size-3.5" aria-hidden="true" />
          {t.students}
        </li>
      )}
    </ul>
  );
}
