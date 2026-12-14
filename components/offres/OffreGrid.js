import OffreCard from "./OffreCard";

// Une grille de cartes : 1 colonne sur mobile, 2 sur tablette, 3 sur grand écran.
// `flex` sur le <li> + `w-full` sur la carte = toutes les cartes d'une ligne ont la même hauteur.
export default function OffreGrid({ offres, lang, dict, now, columns = 3 }) {
  const cols = columns === 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3";
  return (
    <ul className={`grid grid-cols-1 gap-4 ${cols}`}>
      {offres.map((offre) => (
        <li key={offre.id} className="flex">
          <OffreCard offre={offre} lang={lang} dict={dict} now={now} />
        </li>
      ))}
    </ul>
  );
}
