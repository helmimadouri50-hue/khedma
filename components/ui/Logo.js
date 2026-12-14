import Link from "next/link";

// L'étoile à 8 branches (khatem) : un motif qu'on retrouve dans le zellij tunisien.
// Elle est dessinée avec deux carrés superposés, l'un tourné de 45°.
export function LogoMark({ className = "size-9" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-brand-600" />
      <g className="fill-sun-500">
        <rect x="18" y="18" width="28" height="28" rx="3" />
        <rect x="18" y="18" width="28" height="28" rx="3" transform="rotate(45 32 32)" />
      </g>
      <circle cx="32" cy="32" r="7" className="fill-brand-600" />
    </svg>
  );
}

export default function Logo({ lang, light = false }) {
  return (
    <Link href={`/${lang}`} className="flex items-center gap-2.5 rounded-lg" aria-label="Khedma">
      <LogoMark />
      <span
        className={`text-2xl font-extrabold tracking-tight ${light ? "text-white" : "text-brand-800"}`}
      >
        khedma
      </span>
    </Link>
  );
}
