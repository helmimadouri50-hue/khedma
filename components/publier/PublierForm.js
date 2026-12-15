"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CalendarDays, CircleCheck, Clock, Loader2, LocateFixed, MapPin, MessageCircle, Send, X } from "lucide-react";
import categories from "@/data/categories";
import gouvernorats, { getGouvernorat, gouvernoratName } from "@/data/gouvernorats";
import { site } from "@/data/site";
import { formatDay, formatHour, todayInTunisia } from "@/lib/dates";
import { formatDuree, formatPhone, formatSalaire, listSeparator } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { DURATION_UNITS, PERKS, SALARY_UNITS, schemas, toTunisianNumber, TYPES } from "@/lib/publier";
import { whatsappLink } from "@/lib/whatsapp";
import { soumettreAnnonce } from "@/app/[lang]/publier/actions";
import { getCurrentPosition, mapLink } from "@/lib/geo";

// Le message WhatsApp envoyé à l'administrateur.
function buildMessage(v, t, dict, lang, position) {
  const m = t.message;
  const phone = formatPhone(toTunisianNumber(v.telephone) ?? v.telephone);
  const lines = [
    `*${m.header}*`,
    "",
    `${m.titre} : ${v.titre}`,
    `${m.categorie} : ${categories.find((c) => c.slug === v.categorie)?.name[lang]}`,
    `${m.type} : ${dict.types[v.type]}`,
    `${m.lieu} : ${v.ville} (${gouvernoratName(getGouvernorat(v.gouvernorat), lang)})`,
    `${m.debut} : ${formatDay(v.dateDebut, lang)}${v.heureDebut ? `${listSeparator(lang)}${formatHour(v.heureDebut, lang)}` : ""}`,
    `${m.duree} : ${formatDuree({ valeur: v.dureeValeur, unite: v.dureeUnite }, dict)}`,
    `${m.salaire} : ${formatSalaire({ montant: v.salaire, unite: v.salaireUnite }, dict, lang)}`,
  ];
  if (v.avantages?.length) lines.push(`${m.avantages} : ${v.avantages.map((p) => dict.perks[p]).join(", ")}`);
  lines.push(`${m.etudiants} : ${v.etudiants ? m.yes : m.no}`);
  if (v.urgent) lines.push(`${m.urgent} : ${m.yes}`);
  lines.push(
    `${m.employeur} : ${v.employeur}`,
    `${m.telephone} : ${phone}`,
    `${m.whatsapp} : ${v.whatsappSame ? m.yes : m.no}`,
    ...(position ? [`${m.position} : ${mapLink(position)}`] : []),
    "",
    `${m.description} :`,
    v.description.trim(),
    "",
    // Pas d'emoji ici : le lien wa.me les transforme parfois en "�".
    `${m.consent}`
  );
  // En anglais, pas d'espace avant les deux-points (en français et en arabe, on garde " : ").
  const text = lines.join("\n");
  return lang === "en" ? text.replace(/ :(?=\s|$)/gm, ":") : text;
}

// online = true quand la base Supabase est branchée :
// l'annonce est alors enregistrée directement, WhatsApp devient facultatif.
export default function PublierForm({ lang, online = false }) {
  // Les dictionnaires sont importés ici directement (côté navigateur),
  // car ce composant a besoin des fonctions de formatage.
  const dict = getDictionary(lang);
  const t = dict.publish;
  const f = t.fields;
  const [sentLink, setSentLink] = useState(null);
  // Annonce enregistrée dans la base : { id, link }
  const [saved, setSaved] = useState(null);
  // Échec de l'envoi : { code, link } (link = WhatsApp, en secours)
  const [failure, setFailure] = useState(null);
  const o = t.online;
  // Position du lieu de travail (facultative), donnée par le téléphone de l'employeur.
  const [position, setPosition] = useState(null);
  const [positionStatus, setPositionStatus] = useState("idle"); // idle | loading | ok | denied | error | unsupported

  function addPosition() {
    setPositionStatus("loading");
    getCurrentPosition()
      .then((pos) => {
        // 4 décimales ≈ 10 m de précision : largement suffisant.
        setPosition({ lat: Number(pos.lat.toFixed(4)), lng: Number(pos.lng.toFixed(4)) });
        setPositionStatus("ok");
      })
      .catch((err) => setPositionStatus(err.message));
  }

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schemas[lang]),
    defaultValues: {
      titre: "",
      categorie: "",
      type: "",
      description: "",
      gouvernorat: "",
      ville: "",
      dateDebut: "",
      heureDebut: "",
      dureeValeur: 1,
      dureeUnite: "jour",
      salaire: "",
      salaireUnite: "jour",
      avantages: [],
      etudiants: false,
      urgent: false,
      employeur: "",
      telephone: "",
      whatsappSame: true,
      consent: false,
    },
  });

  // useWatch() renvoie les valeurs du formulaire en direct, pour l'aperçu.
  const values = useWatch({ control });

  async function onSubmit(data) {
    if (online) {
      setFailure(null);
      const res = await soumettreAnnonce(lang, data, position);
      if (res.ok) {
        const text = `${t.message.header} – ${res.id}\n\n${buildMessage(data, t, dict, lang, position)}`;
        setSaved({ id: res.id, link: whatsappLink(site.adminWhatsapp, text) });
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (res.code !== "no_db") {
        setFailure({ code: res.code, link: whatsappLink(site.adminWhatsapp, buildMessage(data, t, dict, lang, position)) });
        return;
      }
    }
    // Sans base (ou base pas configurée) : l'ancien fonctionnement, par WhatsApp.
    const link = whatsappLink(site.adminWhatsapp, buildMessage(data, t, dict, lang, position));
    setSentLink(link);
    window.open(link, "_blank", "noopener,noreferrer");
  }

  if (saved) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-10" role="status">
        <CircleCheck className="mx-auto mb-3 size-12 text-emerald-600" aria-hidden="true" />
        <h2 className="text-2xl font-extrabold text-slate-900">{o.sentTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-700">{o.sentText(saved.id)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={saved.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-wa-600 bg-white px-5 py-3 font-bold text-wa-700 hover:bg-emerald-50"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            {o.notify}
          </a>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 font-bold text-white hover:bg-brand-700"
          >
            {o.another}
          </button>
        </div>
      </div>
    );
  }

  if (sentLink) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center sm:p-10" role="status">
        <CircleCheck className="mx-auto mb-3 size-12 text-emerald-600" aria-hidden="true" />
        <h2 className="text-2xl font-extrabold text-slate-900">{t.sentTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-700">{t.sentText}</p>
        <a
          href={sentLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-wa-600 px-6 py-3.5 font-bold text-white hover:bg-wa-700"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          {t.sentAgain}
        </a>
      </div>
    );
  }

  const input =
    "h-12 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2";
  const ok = "border-slate-300 focus:border-brand-500 focus:ring-brand-200";
  const bad = "border-red-500 focus:border-red-500 focus:ring-red-200";
  const cls = (name, extra = "") => `${input} ${errors[name] ? bad : ok} ${extra}`;
  const a11y = (name) => ({
    "aria-invalid": errors[name] ? "true" : "false",
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* LA MISSION */}
        <fieldset className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <legend className="px-1 text-lg font-extrabold text-slate-900">{t.sections.mission}</legend>
          <Field id="titre" label={f.titre} error={errors.titre}>
            <input id="titre" {...register("titre")} {...a11y("titre")} placeholder={f.titrePlaceholder} className={cls("titre")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="categorie" label={f.categorie} error={errors.categorie}>
              <select id="categorie" {...register("categorie")} {...a11y("categorie")} className={cls("categorie")}>
                <option value="">{f.select}</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name[lang]}</option>
                ))}
              </select>
            </Field>
            <Field id="type" label={f.type} error={errors.type}>
              <select id="type" {...register("type")} {...a11y("type")} className={cls("type")}>
                <option value="">{f.select}</option>
                {TYPES.map((type) => (
                  <option key={type} value={type}>{dict.types[type]}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field id="description" label={f.description} error={errors.description}>
            <textarea
              id="description"
              rows={5}
              {...register("description")}
              {...a11y("description")}
              placeholder={f.descriptionPlaceholder}
              className={cls("description", "h-auto py-3 leading-relaxed")}
            />
          </Field>
        </fieldset>

        {/* LIEU ET DATES */}
        <fieldset className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <legend className="px-1 text-lg font-extrabold text-slate-900">{t.sections.place}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="gouvernorat" label={f.gouvernorat} error={errors.gouvernorat}>
              <select id="gouvernorat" {...register("gouvernorat")} {...a11y("gouvernorat")} className={cls("gouvernorat")}>
                <option value="">{f.select}</option>
                {gouvernorats.map((g) => (
                  <option key={g.slug} value={g.slug}>{gouvernoratName(g, lang)}</option>
                ))}
              </select>
            </Field>
            <Field id="ville" label={f.ville} error={errors.ville}>
              <input id="ville" {...register("ville")} {...a11y("ville")} placeholder={f.villePlaceholder} className={cls("ville")} />
            </Field>
            <Field id="dateDebut" label={f.dateDebut} error={errors.dateDebut}>
              <input id="dateDebut" type="date" {...register("dateDebut")} {...a11y("dateDebut")} className={cls("dateDebut")} />
            </Field>
            <Field id="heureDebut" label={f.heureDebut} error={errors.heureDebut}>
              <input id="heureDebut" type="time" {...register("heureDebut")} className={cls("heureDebut")} />
            </Field>
            <Field id="dureeValeur" label={f.dureeValeur} error={errors.dureeValeur}>
              <input
                id="dureeValeur"
                type="number"
                min="1"
                inputMode="numeric"
                {...register("dureeValeur")}
                {...a11y("dureeValeur")}
                className={cls("dureeValeur")}
              />
            </Field>
            <Field id="dureeUnite" label={f.dureeUnite} error={errors.dureeUnite}>
              <select id="dureeUnite" {...register("dureeUnite")} className={cls("dureeUnite")}>
                {DURATION_UNITS.map((u) => (
                  <option key={u} value={u}>{dict.durationUnits[u][1]}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Position du lieu de travail (facultatif) */}
          <div className="space-y-2 rounded-xl bg-brand-50 p-4">
            {positionStatus === "ok" ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 font-bold text-brand-800">
                  <CircleCheck className="size-5 text-emerald-600" aria-hidden="true" />
                  {f.positionAdded}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPosition(null);
                    setPositionStatus("idle");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-slate-600 hover:bg-white"
                >
                  <X className="size-4" aria-hidden="true" />
                  {f.removePosition}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={addPosition}
                disabled={positionStatus === "loading"}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-brand-600 bg-white px-4 py-2.5 text-[15px] font-bold text-brand-700 hover:bg-brand-100 disabled:opacity-70"
              >
                {positionStatus === "loading" ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="size-5" aria-hidden="true" />
                )}
                {positionStatus === "loading" ? dict.geo.locating : f.sharePosition}
              </button>
            )}
            <p className="text-sm text-slate-600">{f.positionHint}</p>
            {["denied", "error", "unsupported"].includes(positionStatus) && (
              <p role="alert" className="text-sm font-semibold text-sun-800">{dict.geo[positionStatus]}</p>
            )}
          </div>
        </fieldset>

        {/* RÉMUNÉRATION */}
        <fieldset className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <legend className="px-1 text-lg font-extrabold text-slate-900">{t.sections.pay}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="salaire" label={f.salaire} error={errors.salaire}>
              <input
                id="salaire"
                type="number"
                min="1"
                inputMode="numeric"
                {...register("salaire")}
                {...a11y("salaire")}
                className={cls("salaire")}
              />
            </Field>
            <Field id="salaireUnite" label={f.salaireUnite} error={errors.salaireUnite}>
              <select id="salaireUnite" {...register("salaireUnite")} className={cls("salaireUnite")}>
                {SALARY_UNITS.map((u) => (
                  <option key={u} value={u}>{dict.salaryUnits[u].replace("/ ", "")}</option>
                ))}
              </select>
            </Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-bold text-slate-700">{f.avantages}</legend>
            <div className="flex flex-wrap gap-2">
              {PERKS.map((perk) => (
                <label
                  key={perk}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-[15px] font-semibold text-slate-800 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50"
                >
                  <input type="checkbox" value={perk} {...register("avantages")} className="size-4 accent-brand-600" />
                  {dict.perks[perk]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex cursor-pointer items-center gap-2.5 text-[15px] font-semibold text-slate-800">
              <input type="checkbox" {...register("etudiants")} className="size-5 accent-brand-600" />
              {f.etudiants}
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[15px] font-semibold text-slate-800">
              <input type="checkbox" {...register("urgent")} className="size-5 accent-sun-600" />
              {f.urgent}
            </label>
          </div>
        </fieldset>

        {/* COORDONNÉES */}
        <fieldset className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <legend className="px-1 text-lg font-extrabold text-slate-900">{t.sections.contact}</legend>
          <Field id="employeur" label={f.employeur} error={errors.employeur}>
            <input id="employeur" {...register("employeur")} {...a11y("employeur")} placeholder={f.employeurPlaceholder} className={cls("employeur")} />
          </Field>
          <Field id="telephone" label={f.telephone} error={errors.telephone}>
            <input
              id="telephone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              {...register("telephone")}
              {...a11y("telephone")}
              placeholder={f.telephonePlaceholder}
              className={cls("telephone")}
            />
          </Field>
          <label className="flex cursor-pointer items-center gap-2.5 text-[15px] font-semibold text-slate-800">
            <input type="checkbox" {...register("whatsappSame")} className="size-5 accent-brand-600" />
            {f.whatsappSame}
          </label>
          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-[15px] text-slate-800">
              <input type="checkbox" {...register("consent")} {...a11y("consent")} className="mt-0.5 size-5 shrink-0 accent-brand-600" />
              {f.consent}
            </label>
            {errors.consent && (
              <p id="consent-error" className="mt-1.5 text-sm font-semibold text-red-600">{errors.consent.message}</p>
            )}
          </div>
        </fieldset>

        <div className="space-y-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-wa-600 px-6 text-lg font-extrabold text-white transition-colors hover:bg-wa-700 disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-5" aria-hidden="true" />
            )}
            {online ? (isSubmitting ? o.sending : o.submit) : t.submit}
          </button>
          <p className="text-center text-sm text-slate-500">{online ? o.submitHint : t.submitHint}</p>
          {failure && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-[15px] text-red-800">
              <p className="font-semibold">{failure.code === "busy" ? o.busyText : o.errorText}</p>
              <a
                href={failure.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-wa-600 px-4 py-2.5 font-bold text-white hover:bg-wa-700"
              >
                <MessageCircle className="size-5" aria-hidden="true" />
                {o.fallback}
              </a>
            </div>
          )}
        </div>
      </form>

      {/* APERÇU EN DIRECT */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Preview values={values} dict={dict} lang={lang} />
        <div className="rounded-2xl bg-sun-50 p-5">
          <p className="mb-2 font-bold text-slate-900">{t.rulesTitle}</p>
          <ul className="list-disc space-y-1 ps-5 text-[15px] text-slate-700">
            {t.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

// Un champ : libellé + contrôle + message d'erreur relié au contrôle.
function Field({ id, label, error, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-bold text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm font-semibold text-red-600">
          {error.message}
        </p>
      )}
    </div>
  );
}

// Aperçu de la carte telle qu'elle apparaîtra sur le site.
function Preview({ values: v, dict, lang }) {
  const t = dict.publish;
  const isEmpty = !v.titre && !v.ville && !v.salaire;
  const gouvernorat = getGouvernorat(v.gouvernorat);
  const salary =
    Number(v.salaire) > 0
      ? formatSalaire({ montant: Number(v.salaire), unite: v.salaireUnite }, dict, lang)
      : `— ${dict.currency}`;

  return (
    <div>
      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">{t.preview}</p>
      <div className="space-y-3 rounded-2xl border-2 border-dashed border-brand-200 bg-white p-5" aria-live="polite">
        {isEmpty ? (
          <p className="py-8 text-center text-slate-500">{t.previewEmpty}</p>
        ) : (
          <>
            {v.urgent && (
              <span className="inline-flex rounded-full bg-sun-500 px-2.5 py-0.5 text-xs font-extrabold uppercase text-brand-950">
                {dict.card.urgent}
              </span>
            )}
            <div>
              <p className="text-lg font-bold leading-snug text-slate-900">{v.titre || "…"}</p>
              <p className="text-sm text-slate-500">{v.employeur || "…"}</p>
            </div>
            <ul className="space-y-1.5 text-[15px] text-slate-700">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 text-brand-500" aria-hidden="true" />
                {[v.ville, gouvernoratName(gouvernorat, lang)].filter(Boolean).join(listSeparator(lang)) || "…"}
              </li>
              <li className="flex items-center gap-2">
                <CalendarDays className="size-4 text-brand-500" aria-hidden="true" />
                {v.dateDebut ? formatDay(v.dateDebut, lang) : "…"}
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 text-brand-500" aria-hidden="true" />
                {Number(v.dureeValeur) > 0 ? formatDuree({ valeur: Number(v.dureeValeur), unite: v.dureeUnite }, dict) : "…"}
                {v.type && ` · ${dict.types[v.type]}`}
              </li>
            </ul>
            <p className="text-xl font-extrabold text-brand-800">{salary}</p>
          </>
        )}
      </div>
    </div>
  );
}
