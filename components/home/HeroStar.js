// La grande étoile à 8 branches (khatem) du hero.
// Elle se dessine une seule fois au chargement (classe .star-draw dans globals.css).
// : chaque trait mesure "1", ce qui simplifie l'animation du tracé.
export default function HeroStar({ className = "" }) {
  return (
    <svg viewBox="0 0 400 400" className={`star-draw ${className}`} aria-hidden="true" fill="none">
      <g stroke="currentColor" strokeLinejoin="round">
        <path strokeWidth="1.5" d="M88 88h224v224H88z" />
        <path strokeWidth="1.5" className="d2" d="M200 41.6 358.4 200 200 358.4 41.6 200z" />
        <circle strokeWidth="1.5" className="d3" cx="200" cy="200" r="56" />
        <path strokeWidth="1" className="d3" d="M128 128h144v144H128z" opacity="0.5" />
        <path strokeWidth="1" className="d3" d="M200 98.2 301.8 200 200 301.8 98.2 200z" opacity="0.5" />
      </g>
      <circle cx="200" cy="200" r="10" fill="var(--color-sun-500)" />
    </svg>
  );
}
