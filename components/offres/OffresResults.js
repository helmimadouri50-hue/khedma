"use client";

import { useEffect, useMemo, useState } from "react";
import { List, Loader2, LocateFixed, Map as MapIcon, ShieldCheck, X } from "lucide-react";
import OffreCard from "./OffreCard";
import OffresMap from "@/components/map/OffresMap";
import { formatSalaire } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { distanceKm, getCurrentPosition, offrePosition, roundKm } from "@/lib/geo";

const RADII = [10, 25, 50, 100];

// Liste des offres + bouton "Près de moi".
//
// Pourquoi un Client Component ? La position du candidat vient de son navigateur
// (navigator.geolocation). On la garde dans le state : elle n'est jamais envoyée au serveur.
//
// `nowIso` vient du serveur : ainsi "il y a 2 h" est identique côté serveur et côté navigateur
// (sinon React signale une différence au moment de l'hydratation).
export default function OffresResults({ offres, lang, nowIso, autoNear = false, columns = 2 }) {
  const dict = getDictionary(lang);
  const t = dict.geo;
  const now = useMemo(() => new Date(nowIso), [nowIso]);

  const [position, setPosition] = useState(null);
  // Si on arrive depuis la pastille "Près de moi" (?proche=1), on commence directement à localiser.
  const [status, setStatus] = useState(autoNear ? "loading" : "idle"); // idle | loading | ok | denied | error | unsupported
  const [radius, setRadius] = useState("all");
  const [view, setView] = useState("list"); // list | map

  // Demande la position ; le résultat arrive plus tard (Promise).
  function askPosition() {
    getCurrentPosition()
      .then((pos) => {
        setPosition(pos);
        setStatus("ok");
      })
      .catch((err) => setStatus(err.message));
  }

  function locate() {
    setStatus("loading");
    askPosition();
  }

  useEffect(() => {
    if (autoNear) askPosition();
  }, [autoNear]);

  function cancel() {
    setPosition(null);
    setStatus("idle");
    setRadius("all");
  }

  // Ajoute la distance à chaque offre, trie de la plus proche à la plus loin, puis applique le rayon.
  const list = useMemo(() => {
    if (!position) return offres.map((offre) => ({ offre }));
    return offres
      .map((offre) => {
        const p = offrePosition(offre);
        return { offre, km: p ? distanceKm(position, p) : Infinity, approx: p?.approx };
      })
      .sort((a, b) => a.km - b.km)
      .filter((x) => radius === "all" || x.km <= Number(radius));
  }, [offres, position, radius]);

  const isActive = status === "ok";

  // Points pour la carte (useMemo : la carte n'est recréée que si la liste change)
  const mapPoints = useMemo(
    () =>
      list
        .map(({ offre }) => ({ offre, pos: offrePosition(offre) }))
        .filter((x) => x.pos)
        .map(({ offre, pos }) => ({
          id: offre.id,
          lat: pos.lat,
          lng: pos.lng,
          approx: pos.approx,
          title: offre.titre,
          subtitle: `${formatSalaire(offre.salaire, dict, lang)} · ${offre.ville}`,
          href: `/${lang}/offres/${offre.slug}`,
          linkLabel: dict.card.details,
        })),
    [list, dict, lang],
  );
  const me = useMemo(() => (position ? { ...position, label: t.you } : null), [position, t.you]);

  return (
    <div className="space-y-4">
      {/* BARRE "PRÈS DE MOI" */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
        {!isActive ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={locate}
              disabled={status === "loading"}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-[15px] font-bold text-white hover:bg-brand-700 disabled:opacity-70"
            >
              {status === "loading" ? (
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="size-5" aria-hidden="true" />
              )}
              {status === "loading" ? t.locating : t.nearMe}
            </button>
            <p className="flex items-center gap-1.5 text-sm text-slate-500">
              <ShieldCheck className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
              {t.privacy}
            </p>
            {["denied", "error", "unsupported"].includes(status) && (
              <p role="alert" className="w-full rounded-xl bg-sun-50 px-3 py-2 text-sm font-semibold text-sun-800">
                {t[status]}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-[15px] font-bold text-brand-800">
              <LocateFixed className="size-5" aria-hidden="true" />
              {t.sortedByDistance}
            </span>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              {t.radius}
              <select
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-[15px] font-semibold text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                <option value="all">{t.any}</option>
                {RADII.map((r) => (
                  <option key={r} value={r}>
                    {r} {lang === "ar" ? "كم" : "km"}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={cancel}
              className="ms-auto inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100"
            >
              <X className="size-4" aria-hidden="true" />
              {t.cancel}
            </button>
          </div>
        )}
      </div>

      {/* LISTE OU CARTE */}
      <div role="group" aria-label={t.mapLabel} className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {[
          ["list", t.list, List],
          ["map", t.map, MapIcon],
        ].map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => setView(value)}
            aria-pressed={view === value}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[15px] font-bold transition-colors ${
              view === value ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {view === "map" && list.length > 0 && <OffresMap points={mapPoints} me={me} height={520} label={t.mapLabel} />}

      {/* RÉSULTATS */}
      {view === "map" && list.length > 0 ? null : list.length > 0 ? (
        <ul className={`grid grid-cols-1 gap-4 ${columns === 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3"}`}>
          {list.map(({ offre, km, approx }) => (
            <li key={offre.id} className="flex">
              <OffreCard
                offre={offre}
                lang={lang}
                dict={dict}
                now={now}
                distance={km !== undefined && km !== Infinity ? (approx ? t.kmApprox : t.km)(roundKm(km)) : null}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-slate-600">
          {t.noneInRadius}
        </p>
      )}
    </div>
  );
}
