import PublierForm from "@/components/publier/PublierForm";
import { getDictionary } from "@/lib/i18n";
import { hasSupabase } from "@/lib/supabase/config";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).publish;
  return { title: t.title, description: t.subtitle };
}

export default async function PublierPage({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).publish;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-2 max-w-2xl text-lg text-slate-600">{t.subtitle}</p>

      <ol className="my-8 grid gap-3 sm:grid-cols-3">
        {(hasSupabase ? t.online.steps : t.steps).map((step, i) => (
          <li key={step.title} className="flex gap-3 rounded-2xl bg-brand-50 p-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-extrabold text-white">
              {i + 1}
            </span>
            <div>
              <p className="font-bold text-slate-900">{step.title}</p>
              <p className="text-[15px] text-slate-600">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <PublierForm lang={lang} online={hasSupabase} />
    </div>
  );
}
