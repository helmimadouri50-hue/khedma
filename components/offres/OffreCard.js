import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { getGouvernorat, gouvernoratName } from "@/data/gouvernorats";
import { startLabel, timeAgo } from "@/lib/dates";
import { formatDuree, formatSalaire, listSeparator } from "@/lib/format";
import Badges from "./Badges";
import ContactButtons from "./ContactButtons";
import PerkIcons from "./PerkIcons";

// Une carte d'annonce. Elle répond en un coup d'œil à : quoi, où, combien, quand.
//
// Astuce : toute la carte est cliquable grâce au lien du titre
// (classe after:absolute after:inset-0 qui étend la zone du lien),
// mais les boutons WhatsApp / Appeler restent cliquables séparément (z-10).
export default function OffreCard({ offre, lang, dict, now, distance = null }) {
  const gouvernorat = getGouvernorat(offre.gouvernorat);

  return (
    <article className="relative flex w-full flex-col gap-4 rounded-[24px] border border-hairline bg-white p-5 transition-colors hover:border-ink/20 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <Badges offre={offre} dict={dict} now={now} />
        <span className="ms-auto shrink-0 pt-0.5 text-[13px] text-ink-soft">{timeAgo(offre.publieLe, dict.time, now)}</span>
      </div>

      <div>
        <h3 className="text-[19px] font-bold leading-snug tracking-tight text-ink rtl:tracking-normal">
          <Link
            dir="auto"
            href={`/${lang}/offres/${offre.slug}`}
            className="after:absolute after:inset-0 after:rounded-[24px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand-500"
          >
            {offre.titre}
          </Link>
        </h3>
        <p dir="auto" className="mt-0.5 text-[15px] text-ink-soft">{offre.employeur}</p>
      </div>

      <ul className="space-y-1.5 text-[15px] text-ink-soft">
        <li className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          {offre.ville}
          {listSeparator(lang)}
          {gouvernoratName(gouvernorat, lang)}
          {distance && (
            <span className="ms-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">{distance}</span>
          )}
        </li>
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          {startLabel(offre, dict.time, lang, now)}
        </li>
        <li className="flex items-center gap-2">
          <Clock className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
          {formatDuree(offre.duree, dict)} · {dict.types[offre.type]}
        </li>
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-2xl font-extrabold tracking-tight text-ink rtl:tracking-normal">{formatSalaire(offre.salaire, dict, lang)}</p>
        <PerkIcons perks={offre.avantages} dict={dict} />
      </div>

      <ContactButtons offre={offre} dict={dict} className="mt-auto pt-1" />
    </article>
  );
}
