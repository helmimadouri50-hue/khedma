import { notFound } from "next/navigation";

// Toute adresse inconnue sous /fr/... ou /en/... affiche la page 404 du site
// (avec la Navbar et le Footer), grâce à ce "catch-all".
export default function CatchAll() {
  notFound();
}
