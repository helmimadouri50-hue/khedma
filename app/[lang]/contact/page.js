import { ChevronDown, MessageCircle } from "lucide-react";
import { site } from "@/data/site";
import { formatPhone } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { whatsappLink } from "@/lib/whatsapp";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { title: getDictionary(lang).contact.title };
}

export default async function ContactPage({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const t = dict.contact;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="display text-4xl text-ink sm:text-5xl">{t.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">{t.subtitle}</p>

      <div className="bg-zellij mt-6 rounded-[24px] bg-brand-700 p-6 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-200">WhatsApp</p>
        <p dir="ltr" className="mt-1 text-3xl font-extrabold rtl:text-right">{formatPhone(site.adminWhatsapp)}</p>
        <a
          href={whatsappLink(site.adminWhatsapp, dict.whatsappMessages.contact)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-wa-600 px-6 py-3.5 font-bold text-white hover:bg-wa-700"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          {t.whatsappButton}
        </a>
      </div>

      <h2 className="mb-4 mt-10 text-2xl font-extrabold text-ink">{t.faqTitle}</h2>
      {/* <details> : une question qui s'ouvre au clic, sans JavaScript. */}
      <div className="space-y-3">
        {t.faq.map((item) => (
          <details key={item.q} className="group rounded-[24px] border border-hairline bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 font-bold text-ink">
              {item.q}
              <ChevronDown className="size-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="px-5 pb-5 text-ink">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
