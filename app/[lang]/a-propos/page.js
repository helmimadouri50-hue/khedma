import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return { title: getDictionary(lang).about.title };
}

export default async function AboutPage({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const t = dict.about;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <LogoMark className="mb-5 size-14" />
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-3 text-xl leading-relaxed text-slate-700">{t.lead}</p>

      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-extrabold text-slate-900">{t.missionTitle}</h2>
        <p className="text-lg leading-relaxed text-slate-700">{t.mission}</p>
      </section>

      <section className="mt-10 rounded-2xl bg-brand-50 p-6">
        <h2 className="mb-4 text-2xl font-extrabold text-slate-900">{t.howTitle}</h2>
        <ul className="space-y-3">
          {t.how.map((item) => (
            <li key={item} className="flex gap-3 text-[17px] text-slate-700">
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-extrabold text-slate-900">{t.forWhoTitle}</h2>
        <ul className="list-disc space-y-2 ps-6 text-[17px] text-slate-700">
          {t.forWho.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={`/${lang}/offres`} className="rounded-xl bg-brand-600 px-5 py-3 font-bold text-white hover:bg-brand-700">
          {dict.home.seeAll}
        </Link>
        <Link href={`/${lang}/publier`} className="rounded-xl bg-sun-500 px-5 py-3 font-bold text-brand-950 hover:bg-sun-400">
          {dict.nav.publish}
        </Link>
      </div>
    </div>
  );
}
