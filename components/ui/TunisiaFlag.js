// Le drapeau tunisien, dessiné en SVG (pas d'image à charger).
// Proportions officielles 3:2 : fond rouge, disque blanc, croissant et étoile rouges.
//
// Animation (voir globals.css) :
// - .flag-wave  : le drapeau ondule doucement, comme dans le vent
// - .flag-shine : un reflet de lumière passe sur le tissu
// Les deux s'arrêtent si l'utilisateur a demandé "réduire les animations" dans son téléphone.
export default function TunisiaFlag({ className = "h-5" }) {
  return (
    <span className="flag-wave inline-flex" aria-hidden="true">
      <svg viewBox="-60 -40 120 80" className={`${className} w-auto rounded-[3px] shadow-sm ring-1 ring-black/10`}>
        <defs>
          <linearGradient id="flag-shine-gradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="flag-clip">
            <rect x="-60" y="-40" width="120" height="80" />
          </clipPath>
        </defs>
        <g clipPath="url(#flag-clip)">
          <rect x="-60" y="-40" width="120" height="80" fill="#e70013" />
          <circle r="20" fill="#fff" />
          <circle r="15" fill="#e70013" />
          <circle cx="4" r="12" fill="#fff" />
          <path fill="#e70013" d="M-5 0l16.281-5.29L1.22 8.56v-17.12l10.061 13.85z" />
          <rect className="flag-shine" x="-100" y="-40" width="50" height="80" fill="url(#flag-shine-gradient)" />
        </g>
      </svg>
    </span>
  );
}
