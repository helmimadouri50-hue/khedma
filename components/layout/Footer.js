import Link from "next/link";
import { MessageCircle, ShieldCheck } from "lucide-react";
import Logo from "@/components/ui/Logo";
import categories from "@/data/categories";
import { site } from "@/data/site";
import { formatPhone } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

const POPULAR = ["restauration", "hotellerie", "evenements", "agriculture", "livraison"];

export default function Footer({ lang, dict }) {
  const t = dict.footer;
  const popular = categories.filter((c) => POPULAR.includes(c.slug));
  const year = new Date().getFullYear();

  return (
    <footer className="bg-zellij mt-16 bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo lang={lang} light />
          <p className="text-[15px] leading-relaxed text-brand-200">{t.tagline}</p>
          <p className="flex items-start gap-2 rounded-xl bg-white/5 p-3 text-sm font-semibold text-sun-300">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t.safety}
          </p>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{t.links}</h2>
          <ul className="space-y-2 text-[15px]">
            <li><Link className="hover:text-white" href={`/${lang}/offres`}>{dict.nav.offers}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}/categories`}>{dict.nav.categories}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}/publier`}>{dict.nav.publish}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}/a-propos`}>{dict.nav.about}</Link></li>
            <li><Link className="hover:text-white" href={`/${lang}/contact`}>{dict.nav.contact}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{t.popular}</h2>
          <ul className="space-y-2 text-[15px]">
            {popular.map((c) => (
              <li key={c.slug}>
                <Link className="hover:text-white" href={`/${lang}/categories/${c.slug}`}>
                  {c.name[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{t.contact}</h2>
          <a
            href={whatsappLink(site.adminWhatsapp, dict.whatsappMessages.contact)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-wa-600 px-4 py-2.5 text-[15px] font-bold text-white hover:bg-wa-700"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            <span dir="ltr">{formatPhone(site.adminWhatsapp)}</span>
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-brand-300">
          © {year} Khedma. {t.rights}
        </p>
      </div>
    </footer>
  );
}
