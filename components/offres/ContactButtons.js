import { MessageCircle, Phone } from "lucide-react";
import { telLink, whatsappLink } from "@/lib/whatsapp";

// Les deux boutons de contact : WhatsApp (avec message pré-rempli) et Appeler.
// `size="lg"` pour la page détail, plus petit sur les cartes.
export default function ContactButtons({ offre, dict, size = "md", className = "" }) {
  const t = dict.card;
  const message = dict.whatsappMessages.candidate(offre);
  const base =
    "relative z-10 inline-flex flex-1 items-center justify-center gap-2 rounded-full font-semibold transition-colors";
  const sizes = size === "lg" ? "min-h-13 px-5 py-3 text-[17px]" : "min-h-11 px-3 py-2 text-[15px]";

  return (
    <div className={`flex gap-2 ${className}`}>
      {offre.whatsapp && (
        <a
          href={whatsappLink(offre.whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t.whatsapp} – ${offre.titre}`}
          className={`${base} ${sizes} bg-wa-600 text-white hover:bg-wa-700`}
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          {t.whatsapp}
        </a>
      )}
      {offre.telephone && (
        <a
          href={telLink(offre.telephone)}
          aria-label={`${t.call} – ${offre.titre}`}
          className={`${base} ${sizes} bg-ground text-ink hover:bg-hairline`}
        >
          <Phone className="size-5" aria-hidden="true" />
          {t.call}
        </a>
      )}
    </div>
  );
}
