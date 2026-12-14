// Toutes les dates sont calculées à l'heure de la Tunisie,
// même si le serveur (Vercel) est ailleurs dans le monde.
import { intlLocale } from "./i18n";

const TIME_ZONE = "Africa/Tunis";

// Date du jour en Tunisie, au format "AAAA-MM-JJ".
// "en-CA" est utilisé uniquement parce qu'il donne ce format.
export function todayInTunisia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}

// Ajoute (ou retire) des jours à une date "AAAA-MM-JJ".
export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// "2026-12-19" -> "samedi 19 décembre" / "Saturday 19 December"
export function formatDay(dateStr, lang, { withWeekday = true } = {}) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return new Intl.DateTimeFormat(intlLocale(lang), {
    timeZone: "UTC",
    weekday: withWeekday ? "long" : undefined,
    day: "numeric",
    month: "long",
  }).format(d);
}

// "17:00" -> "17 h" en français, "17:00" en anglais
export function formatHour(hour, lang) {
  if (!hour) return "";
  if (lang === "fr") {
    const [h, m] = hour.split(":");
    return m === "00" ? `${Number(h)} h` : `${Number(h)} h ${m}`;
  }
  return hour;
}

// Texte du début de mission : "Dès demain", "À partir du samedi 19 décembre"...
export function startLabel(offre, t, lang, now = new Date()) {
  const today = todayInTunisia(now);
  if (offre.dateDebut === today) return t.startsToday;
  if (offre.dateDebut === addDays(today, 1)) return t.startsTomorrow;
  if (offre.dateDebut < today) return t.started(formatDay(offre.dateDebut, lang, { withWeekday: false }));
  return t.startsOn(formatDay(offre.dateDebut, lang));
}

// Temps écoulé depuis la publication : "il y a 2 h", "hier"...
export function timeAgo(isoDate, t, now = new Date()) {
  const minutes = Math.floor((now - new Date(isoDate)) / 60000);
  if (minutes < 1) return t.justNow;
  if (minutes < 60) return t.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  if (days === 1) return t.yesterday;
  return t.daysAgo(days);
}
