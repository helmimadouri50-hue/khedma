"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

// Carte interactive avec Leaflet + OpenStreetMap : gratuit, sans clé API, sans Google.
//
// Leaflet a besoin de `window` (il n'existe que dans le navigateur).
// On le charge donc dans un useEffect, avec import() : il ne s'exécute jamais sur le serveur.
//
// props :
// - points : [{ id, lat, lng, approx, title, subtitle, href, linkLabel }]
// - me     : { lat, lng, label } position du candidat (facultatif)
// - single : true sur la page d'une annonce (zoom plus proche)
export default function OffresMap({ points, me = null, single = false, height = 420, label }) {
  const containerRef = useRef(null);

  useEffect(() => {
    let map;
    let cancelled = false;

    import("leaflet").then(({ default: L }) => {
      if (cancelled || !containerRef.current) return;

      map = L.map(containerRef.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      // Marqueur personnalisé (en HTML/CSS : pas d'image à charger)
      const pin = (approx) =>
        L.divIcon({
          className: "",
          html: `<span class="kh-pin${approx ? " kh-pin-approx" : ""}"></span>`,
          iconSize: [30, 30],
          iconAnchor: [15, 30],
          popupAnchor: [0, -28],
        });

      // On échappe le texte pour ne jamais injecter de HTML venant des annonces
      const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

      const bounds = [];
      for (const p of points) {
        const marker = L.marker([p.lat, p.lng], { icon: pin(p.approx), title: p.title }).addTo(map);
        if (!single) {
          marker.bindPopup(
            `<div class="kh-popup"><strong dir="auto">${esc(p.title)}</strong><br>${esc(p.subtitle)}<br><a href="${esc(p.href)}">${esc(p.linkLabel)}</a></div>`,
          );
        }
        // Position approximative : un cercle montre la zone
        if (p.approx && single) {
          L.circle([p.lat, p.lng], { radius: 6000, color: "#1e5aa8", weight: 1, fillOpacity: 0.08 }).addTo(map);
        }
        bounds.push([p.lat, p.lng]);
      }

      if (me) {
        L.marker([me.lat, me.lng], {
          icon: L.divIcon({
            className: "",
            html: '<span class="kh-me"></span>',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
          }),
          title: me.label,
          zIndexOffset: 1000,
        })
          .addTo(map)
          .bindTooltip(esc(me.label), { direction: "top", offset: [0, -8] });
        bounds.push([me.lat, me.lng]);
      }

      if (single && points[0]) {
        map.setView([points[0].lat, points[0].lng], points[0].approx ? 10 : 14);
      } else if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
      } else if (bounds.length === 1) {
        map.setView(bounds[0], 12);
      } else {
        map.setView([34.9, 9.6], 6); // toute la Tunisie
      }
    });

    // Nettoyage : quand le composant disparaît ou que les points changent, on détruit la carte
    return () => {
      cancelled = true;
      if (map) map.remove();
    };
  }, [points, me, single]);

  return (
    // dir="ltr" : Leaflet ne gère pas bien le sens droite-à-gauche.
    // isolate : la carte reste sous la Navbar collante quand on fait défiler la page.
    <div
      ref={containerRef}
      dir="ltr"
      role="region"
      aria-label={label}
      className="isolate w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
      style={{ height }}
    />
  );
}
