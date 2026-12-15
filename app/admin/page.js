import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, ExternalLink, LogOut, MapPin, Search } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { changerStatut, logout } from "./actions";
import { hasSupabase } from "@/lib/supabase/config";
import { getAdmin } from "@/lib/supabase/server";
import { rowToOffre } from "@/lib/offres-source";
import { getDictionary } from "@/lib/i18n";
import { getCategorie } from "@/data/categories";
import { getGouvernorat } from "@/data/gouvernorats";
import { addDays, formatDay, formatHour, timeAgo, todayInTunisia } from "@/lib/dates";
import { formatDuree, formatPhone, formatSalaire } from "@/lib/format";
import { mapLink } from "@/lib/geo";

// Toujours calculée à la demande : elle dépend de la personne connectée.
export const dynamic = "force-dynamic";

export const metadata = { title: "Tableau de bord" };

const dict = getDictionary("fr");

// Les onglets du menu. `match` dit quelles annonces vont dans chaque onglet.
const VUES = [
  { key: "attente", label: "En attente", match: (o) => o.statut === "en_attente" },
  { key: "actives", label: "En ligne", match: (o, today) => o.statut === "active" && o.dateExpiration >= today },
  { key: "expirees", label: "Expirées", match: (o, today) => o.statut === "active" && o.dateExpiration < today },
  { key: "pourvues", label: "Pourvues", match: (o) => o.statut === "pourvue" },
  { key: "archives", label: "Refusées et archivées", match: (o) => o.statut === "refusee" || o.statut === "archivee" },
];

// Les boutons proposés selon l'onglet.
const BOUTONS = {
  attente: [["valider", "Valider et publier", "primary"], ["refuser", "Refuser", "danger"]],
  actives: [["pourvue", "Marquer pourvue", "secondary"], ["prolonger", "Prolonger 7 jours", "secondary"], ["archiver", "Archiver", "danger"]],
  expirees: [["prolonger", "Prolonger 7 jours", "primary"], ["archiver", "Archiver", "danger"]],
  pourvues: [["remettre", "Remettre en ligne", "secondary"], ["archiver", "Archiver", "danger"]],
  archives: [["remettre", "Remettre en ligne", "secondary"]],
};

const BTN = {
  primary: "bg-emerald-700 text-white hover:bg-emerald-800",
  secondary: "border border-brand-600 bg-white text-brand-700 hover:bg-brand-50",
  danger: "border border-red-600 bg-white text-red-700 hover:bg-red-50",
};

export default async function AdminPage({ searchParams }) {
  if (!hasSupabase) {
    return <p className="p-8 text-lg">La base Supabase n&apos;est pas configurée (voir README, section Supabase).</p>;
  }

  // 1. Qui est connecté ?
  const { supabase, user, isAdmin } = await getAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="max-w-sm space-y-4 rounded-2xl bg-white p-6 text-center ring-1 ring-slate-200">
          <p className="font-bold text-slate-900">Ce compte n&apos;a pas accès à l&apos;espace admin.</p>
          <form action={logout}>
            <button className="h-11 rounded-xl bg-brand-600 px-5 font-bold text-white">Se déconnecter</button>
          </form>
        </div>
      </main>
    );
  }

  // 2. Les annonces (l'admin voit tout grâce à la RLS).
  const sp = await searchParams;
  const vue = VUES.some((v) => v.key === sp.vue) ? sp.vue : "attente";
  const q = String(sp.q ?? "").trim().toLowerCase();
  const msg = typeof sp.msg === "string" ? sp.msg.slice(0, 160) : "";

  const { data, error } = await supabase.from("offres").select("*").order("cree_le", { ascending: false });
  const all = (data ?? []).map((r) => ({ ...rowToOffre(r), creeLe: r.cree_le }));
  const now = new Date();
  const today = todayInTunisia(now);

  const counts = Object.fromEntries(VUES.map((v) => [v.key, all.filter((o) => v.match(o, today)).length]));
  const current = VUES.find((v) => v.key === vue);
  const list = all
    .filter((o) => current.match(o, today))
    .filter((o) => !q || `${o.id} ${o.titre} ${o.ville} ${o.employeur}`.toLowerCase().includes(q));
  const selected = list.find((o) => o.id === sp.id) ?? list[0];

  const recuesAujourdhui = all.filter((o) => todayInTunisia(new Date(o.creeLe)) === today).length;
  const expirentBientot = all.filter(
    (o) => o.statut === "active" && o.dateExpiration >= today && o.dateExpiration <= addDays(today, 7)
  ).length;

  const stats = [
    { label: "En attente", value: counts.attente, hint: "à vérifier", color: "text-amber-700" },
    { label: "En ligne", value: counts.actives, hint: "visibles par les candidats", color: "text-brand-700" },
    { label: "Reçues aujourd'hui", value: recuesAujourdhui, hint: "toutes annonces", color: "text-slate-900" },
    { label: "Expirent sous 7 jours", value: expirentBientot, hint: "à prolonger ou archiver", color: "text-red-700" },
  ];

  const href = (params) => {
    const p = new URLSearchParams({ vue, ...(q ? { q } : {}), ...params });
    return `/admin?${p}`;
  };

  return (
    <div className="flex min-h-screen flex-wrap">
      {/* MENU */}
      <aside className="flex w-full flex-col gap-6 bg-brand-900 p-4 text-white md:sticky md:top-0 md:h-screen md:w-64 md:p-5">
        <div className="flex items-center gap-2.5 px-1">
          <LogoMark className="size-9" />
          <div className="leading-tight">
            <p className="text-xl font-extrabold">khedma</p>
            <p className="text-xs text-brand-200">Espace admin</p>
          </div>
        </div>
        <nav aria-label="Menu admin" className="flex gap-1 overflow-x-auto md:flex-col">
          {VUES.map((v) => (
            <Link
              key={v.key}
              href={`/admin?vue=${v.key}`}
              aria-current={v.key === vue ? "page" : undefined}
              className={`flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-xl px-3 text-[15px] font-semibold ${
                v.key === vue ? "bg-brand-600" : "hover:bg-white/10"
              }`}
            >
              {v.label}
              <span
                className={`min-w-6 rounded-full px-2 text-center text-xs font-bold ${
                  v.key === "attente" && counts.attente > 0 ? "bg-sun-500 text-slate-900" : "bg-white/15"
                }`}
              >
                {counts[v.key]}
              </span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden space-y-2 rounded-xl bg-white/10 p-3 md:block">
          <p className="truncate text-xs text-brand-200">{user.email}</p>
          <form action={logout}>
            <button className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/30 text-sm font-semibold hover:bg-white/10">
              <LogOut className="size-4" aria-hidden="true" /> Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      {/* CONTENU */}
      <main className="min-w-0 flex-[999_1_560px] space-y-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{current.label}</h1>
            <p className="text-slate-600">
              {vue === "attente"
                ? "Vérifiez chaque annonce avant qu'elle apparaisse sur le site."
                : `${list.length} annonce${list.length > 1 ? "s" : ""}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <form action="/admin" className="flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3">
              <input type="hidden" name="vue" value={vue} />
              <Search className="size-4 text-slate-500" aria-hidden="true" />
              <label htmlFor="q" className="sr-only">Rechercher</label>
              <input id="q" name="q" defaultValue={q} placeholder="ID, ville, titre…" className="w-40 bg-transparent text-[15px] outline-none sm:w-56" />
            </form>
            <a href="/fr" target="_blank" className="flex h-11 items-center gap-2 rounded-xl bg-sun-500 px-4 font-bold text-slate-900 hover:bg-sun-400">
              Voir le site <ExternalLink className="size-4" aria-hidden="true" />
            </a>
            <form action={logout} className="md:hidden">
              <button className="flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 font-semibold">
                <LogOut className="size-4" aria-hidden="true" /> Quitter
              </button>
            </form>
          </div>
        </header>

        {msg && (
          <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-900">{msg}</p>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-800">Erreur Supabase : {error.message}</p>
        )}

        <section aria-label="Chiffres" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <p className="text-sm font-semibold text-slate-600">{s.label}</p>
              <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500">{s.hint}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-start gap-5">
          {/* LISTE */}
          <section aria-label="Liste des annonces" className="min-w-0 flex-[1_1_340px] overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
            {list.length === 0 && <p className="p-6 text-slate-600">Rien ici pour le moment.</p>}
            <ul>
              {list.map((o) => {
                const active = selected?.id === o.id;
                return (
                  <li key={o.id} className="border-b border-slate-100 last:border-0">
                    <Link
                      href={href({ id: o.id })}
                      aria-current={active ? "true" : undefined}
                      className={`block border-s-4 px-4 py-3 ${active ? "border-brand-600 bg-brand-50" : "border-transparent hover:bg-slate-50"}`}
                    >
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="font-bold text-slate-900">{o.titre}</span>
                        <span className="shrink-0 text-xs text-slate-500">{timeAgo(o.creeLe, dict.time, now)}</span>
                      </span>
                      <span className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-slate-600">
                        <span>{o.id}</span>
                        <span>{o.ville}</span>
                        <span>{formatSalaire(o.salaire, dict, "fr")}</span>
                      </span>
                      {o.urgent && (
                        <span className="mt-1 inline-block rounded-full bg-red-50 px-2 text-xs font-bold text-red-800">URGENT</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* DÉTAIL */}
          {selected && (
            <section aria-label="Détail de l'annonce" className="min-w-0 flex-[1.3_1_420px] space-y-5 rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {selected.id} · reçue {timeAgo(selected.creeLe, dict.time, now)}
                </p>
                <h2 className="text-2xl font-extrabold text-slate-900">{selected.titre}</h2>
                <p className="text-slate-600">{selected.employeur}</p>
              </div>
              <dl className="grid grid-cols-2 gap-2.5">
                {[
                  ["Lieu", `${selected.ville} (${getGouvernorat(selected.gouvernorat)?.name ?? selected.gouvernorat})`],
                  ["Catégorie", getCategorie(selected.categorie)?.name.fr ?? selected.categorie],
                  ["Salaire", formatSalaire(selected.salaire, dict, "fr")],
                  ["Durée", formatDuree(selected.duree, dict)],
                  ["Début", `${formatDay(selected.dateDebut, "fr")}${selected.heureDebut ? `, ${formatHour(selected.heureDebut, "fr")}` : ""}`],
                  ["Expire le", formatDay(selected.dateExpiration, "fr")],
                  ["Téléphone", formatPhone(selected.telephone)],
                  ["WhatsApp", selected.whatsapp ? "Oui" : "Non"],
                  ["Type", dict.types[selected.type]],
                  ["Étudiants acceptés", selected.etudiants ? "Oui" : "Non"],
                  ["Avantages", selected.avantages.map((p) => dict.perks[p]).join(", ") || "Aucun"],
                  ["Urgent", selected.urgent ? "Oui" : "Non"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 px-3 py-2">
                    <dt className="text-xs font-semibold text-slate-500">{k}</dt>
                    <dd className="font-bold text-slate-900">{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <p className="mb-1 text-sm font-semibold text-slate-500">Description</p>
                <p className="whitespace-pre-line leading-relaxed text-slate-800" dir="auto">{selected.description}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <a href={`tel:${selected.telephone}`} className="rounded-lg bg-slate-100 px-3 py-2 font-semibold text-slate-800 hover:bg-slate-200">
                  Appeler l&apos;employeur
                </a>
                {selected.position && (
                  <a href={mapLink(selected.position)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 font-semibold text-slate-800 hover:bg-slate-200">
                    <MapPin className="size-4" aria-hidden="true" /> Voir le lieu
                  </a>
                )}
                {["active", "pourvue"].includes(selected.statut) && (
                  <a href={`/fr/offres/${selected.slug}`} target="_blank" className="rounded-lg bg-slate-100 px-3 py-2 font-semibold text-slate-800 hover:bg-slate-200">
                    Voir sur le site
                  </a>
                )}
              </div>
              {vue === "attente" && (
                <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
                  <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                  Appelez l&apos;employeur si un détail vous semble douteux avant de valider.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {BOUTONS[vue].map(([op, label, kind]) => (
                  <form key={op} action={changerStatut} className="flex-1 basis-36">
                    <input type="hidden" name="id" value={selected.id} />
                    <input type="hidden" name="op" value={op} />
                    <input type="hidden" name="vue" value={vue} />
                    <button className={`h-12 w-full rounded-xl px-4 font-bold ${BTN[kind]}`}>{label}</button>
                  </form>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
