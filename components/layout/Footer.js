import Link from "next/link";
import { MessageCircle, ShieldCheck } from "lucide-react";
import Logo from "@/components/ui/Logo";
import categories from "@/data/categories";
import { site } from "@/data/site";
import { formatPhone } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

const POPULAR = ["restauration", "hotellerie", "evenements", "agriculture", "livraison"];

// Pied de page clair et discret : petits textes gris, comme une table des matières.
export default function Footer({ lang, dict }) {
  const t = dict.footer;
  const popular = categories.filter((c) => POPULAR.includes(c.slug));
  const year = new Date().getFullYear();
  const link = "text-ink-soft hover:text-ink hover:underline";

  return (
    <footer className="mt-8 border-t border-hairline bg-ground text-[14px]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo lang={lang} />
          <p className="leading-relaxed text-ink-soft">{t.tagline}</p>
          <p className="flex items-start gap-2 text-ink-soft">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
            {t.safety}
          </p>
        </div>

        <div>
          <h2 className="mb-3 font-semibold text-ink">{t.links}</h2>
          <ul className="space-y-2.5">
            <li><Link className={link} href={`/${lang}/offres`}>{dict.nav.offers}</Link></li>
            <li><Link className={link} href={`/${lang}/categories`}>{dict.nav.categories}</Link></li>
            <li><Link className={link} href={`/${lang}/publier`}>{dict.nav.publish}</Link></li>
            <li><Link className={link} href={`/${lang}/a-propos`}>{dict.nav.about}</Link></li>
            <li><Link className={link} href={`/${lang}/contact`}>{dict.nav.contact}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-semibold text-ink">{t.popular}</h2>
          <ul className="space-y-2.5">
            {popular.map((c) => (
              <li key={c.slug}>
                <Link className={link} href={`/${lang}/categories/${c.slug}`}>
                  {c.name[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-semibold text-ink">{t.contact}</h2>
          <a
            href={whatsappLink(site.adminWhatsapp, dict.whatsappMessages.contact)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-wa-600 px-4 font-semibold text-white hover:bg-wa-700"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            <span dir="ltr">{formatPhone(site.adminWhatsapp)}</span>
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-6xl border-t border-hairline px-5 py-5 text-ink-soft">
        © {year} Khedma. {t.rights}
      </div>
    </footer>
  );
}
