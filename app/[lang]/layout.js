import { notFound } from "next/navigation";
import "@fontsource-variable/cairo";
import "../globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getDictionary, getDirection, hasLocale, locales } from "@/lib/i18n";
import { site } from "@/data/site";

// Next.js prépare une version de chaque page pour chaque langue : /fr et /en.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.meta.title, template: "%s · Khedma" },
    description: dict.meta.description,
    openGraph: { siteName: "Khedma", locale: { fr: "fr_TN", en: "en_GB", ar: "ar_TN" }[lang], type: "website" },
  };
}

export const viewport = {
  themeColor: "#1e5aa8",
};

// Layout racine : il entoure toutes les pages (Navbar en haut, Footer en bas).
// `params` est une Promise dans Next.js 15+ : il faut l'attendre avec `await`.
export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html lang={lang} dir={getDirection(lang)}>
      {/* has-[[data-contact-bar]] : si la page contient la barre de contact fixe (page détail mobile),
          on ajoute de l'espace en bas pour qu'elle ne cache pas le footer. */}
      <body className="flex min-h-screen flex-col antialiased has-[[data-contact-bar]]:pb-20 lg:has-[[data-contact-bar]]:pb-0">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
        >
          {dict.common.skip}
        </a>
        <Navbar lang={lang} t={dict.nav} />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} dict={dict} />
      </body>
    </html>
  );
}
