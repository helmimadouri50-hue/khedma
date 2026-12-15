// Tout ce qui concerne la position et la distance.
// Aucune position n'est enregistrée : le calcul se fait dans le navigateur du candidat.
import { getGouvernorat } from "@/data/gouvernorats";

// Position d'une annonce.
// - Si l'annonce a une `position` : on l'utilise (approx = false).
// - Sinon : centre du gouvernorat (approx = true).
export function offrePosition(offre) {
  if (offre.position) return { ...offre.position, approx: false };
  const g = getGouvernorat(offre.gouvernorat);
  return g ? { lat: g.lat, lng: g.lng, approx: true } : null;
}

// Distance "à vol d'oiseau" entre deux points, en km (formule de Haversine).
// La Terre est une sphère : on ne peut pas faire Pythagore sur la latitude et la longitude.
export function distanceKm(a, b) {
  const R = 6371; // rayon de la Terre en km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// 0.4 -> "< 1", 12.6 -> "13", 143 -> "140"
export function roundKm(km) {
  if (km < 1) return "< 1";
  if (km >= 100) return String(Math.round(km / 10) * 10);
  return String(Math.round(km));
}

// Lien Google Maps "itinéraire" vers une position (pas de clé API nécessaire).
export function directionsLink(pos) {
  return `https://www.google.com/maps/dir/?api=1&destination=${pos.lat},${pos.lng}`;
}

// Lien Google Maps vers un point (pour le message WhatsApp de l'employeur).
export function mapLink(pos) {
  return `https://maps.google.com/?q=${pos.lat},${pos.lng}`;
}

// Demande la position au navigateur. Renvoie une Promise { lat, lng }.
// Erreurs possibles : "unsupported", "denied", "error".
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (err) => reject(new Error(err.code === err.PERMISSION_DENIED ? "denied" : "error")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  });
}
