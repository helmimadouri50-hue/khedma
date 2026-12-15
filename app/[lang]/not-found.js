import Link from "next/link";
import { LogoMark } from "@/components/ui/Logo";

// not-found.js ne reçoit pas `params` : on ne connaît pas la langue ici.
// On affiche donc le message dans les trois langues.
export default function NotFound() {
  return (
    <div className="bg-zellij-light mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
      <LogoMark className="mb-6 size-16" />
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Page introuvable · Page not found</h1>
      <p lang="ar" dir="rtl" className="mt-1 text-xl font-bold text-slate-700">الصفحة موش موجودة</p>
      <p className="mt-2 text-slate-600">
        Cette page n&apos;existe pas ou l&apos;annonce a été retirée.
        <br />
        This page doesn&apos;t exist or the ad has been removed.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/fr/offres" className="rounded-xl bg-brand-600 px-5 py-3 font-bold text-white hover:bg-brand-700">
          Voir les offres
        </Link>
        <Link href="/en/offres" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-700 hover:bg-slate-50">
          See jobs
        </Link>
        <Link href="/ar/offres" lang="ar" className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-700 hover:bg-slate-50">
          شوف الخدمات
        </Link>
      </div>
    </div>
  );
}
