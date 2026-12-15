import "@fontsource-variable/cairo";
import "../globals.css";

// L'espace admin a son propre layout racine (sans la Navbar et le Footer du site).
export const metadata = {
  title: { default: "Admin", template: "%s · Admin Khedma" },
  // Ces pages ne doivent jamais apparaître sur Google.
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <html lang="fr" dir="ltr">
      <body className="min-h-screen bg-slate-100 antialiased">{children}</body>
    </html>
  );
}
