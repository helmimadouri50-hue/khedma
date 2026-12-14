import { BedDouble, Bus, Soup } from "lucide-react";

const icons = { loge: BedDouble, nourri: Soup, transport: Bus };

// Avantages de la mission : Logé, Nourri, Transport.
export default function PerkIcons({ perks, dict }) {
  if (!perks.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {perks.map((perk) => {
        const Icon = icons[perk];
        return (
          <li
            key={perk}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700"
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {dict.perks[perk]}
          </li>
        );
      })}
    </ul>
  );
}
