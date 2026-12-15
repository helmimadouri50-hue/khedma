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
    <article className="relative flex w-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <Badges offre={offre} dict={dict} now={now} />
        <span className="shrink-0 pt-0.5 text-xs text-slate-500">{timeAgo(offre.publieLe, dict.time, now)}</span>
      </div>

      <div>
        <h3 className="text-lg font-bold leading-snug text-slate-900">
          <Link
            dir="auto"
            href={`/${lang}/offres/${offre.slug}`}
            className="after:absolute after:inset-0 after:rounded-2xl hover:text-brand-700 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand-500"
          >
            {offre.titre}
          </Link>
        </h3>
        <p dir="auto" className="text-sm text-slate-500">{offre.employeur}</p>
      </div>

      <ul className="space-y-1.5 text-[15px] text-slate-700">
        <li className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-brand-500" aria-hidden="true" />
          {offre.ville}
          {listSeparator(lang)}
          {gouvernoratName(gouvernorat, lang)}
          {distance && (
            <span className="ms-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">{distance}</span>
          )}
        </li>
        <li className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0 text-brand-500" aria-hidden="true" />
          {startLabel(offre, dict.time, lang, now)}
        </li>
        <li className="flex items-center gap-2">
          <Clock className="size-4 shrink-0 text-brand-500" aria-hidden="true" />
          {formatDuree(offre.duree, dict)} · {dict.types[offre.type]}
        </li>
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xl font-extrabold text-brand-800">{formatSalaire(offre.salaire, dict, lang)}</p>
        <PerkIcons perks={offre.avantages} dict={dict} />
      </div>

      <ContactButtons offre={offre} dict={dict} className="mt-auto pt-1" />
    </article>
  );
}
