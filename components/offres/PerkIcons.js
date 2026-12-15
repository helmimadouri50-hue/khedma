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
            className="inline-flex items-center gap-1 rounded-full bg-ground px-2.5 py-1 text-[13px] font-medium text-ink-soft"
          >
            <Icon className="size-3.5" aria-hidden="true" />
            {dict.perks[perk]}
          </li>
        );
      })}
    </ul>
  );
}
