/**
 * Функції локалізації підписів (uk-значення в даних → en для показу).
 *
 * Мапи значень живуть у site-en.ts (їх генерує scripts/i18n-sync.ts,
 * кеш — i18n-memory.json), а хелпери — тут, щоб генератор не мав
 * щоразу копіювати функції. Усі хелпери повертають uk-значення для
 * lang !== "en".
 */

import type { Lang } from "@/lib/lang";
import {
  certGroupLabels,
  certHrefLabels,
  certNoteLabels,
  forumTopicLabels,
  reviewGroupLabels,
} from "./site-en";

const _cg = certGroupLabels as unknown as Record<string, string>;
const _ch = certHrefLabels as unknown as Record<string, string>;
const _cn = certNoteLabels as unknown as Record<string, string>;
const _ft = forumTopicLabels as unknown as Record<string, string>;
const _rg = reviewGroupLabels as unknown as Record<string, { en: string; short: string }>;

/** Місяці у датах відгуків («жовтень 2025» → «October 2025»). Статична мапа. */
const monthsEn: Record<string, string> = {
  січень: "January",
  лютий: "February",
  березень: "March",
  квітень: "April",
  травень: "May",
  червень: "June",
  липень: "July",
  серпень: "August",
  вересень: "September",
  жовтень: "October",
  листопад: "November",
  грудень: "December",
};

/** Напрями відгуків (довгий/короткий підпис). */
export function reviewGroupLong(group: string, lang: Lang): string {
  if (lang !== "en") return group;
  return _rg[group]?.en ?? group;
}

export function reviewGroupShort(group: string, lang: Lang): string {
  if (lang !== "en") return group;
  return _rg[group]?.short ?? group;
}

/** «жовтень 2025» → «October 2025»; незнайомий формат лишається як є. */
export function formatReviewDate(ukDate: string, lang: Lang): string {
  if (lang !== "en") return ukDate;
  const [month, ...rest] = ukDate.trim().split(" ");
  const en = monthsEn[month];
  return en ? [en, ...rest].join(" ") : ukDate;
}

/** Група сертифіката. */
export function certGroupLabel(group: string, lang: Lang): string {
  if (lang !== "en") return group;
  return _cg[group] ?? group;
}

/** Місяці для дат сертифікатів («01.12.2026» → «December 1, 2026»). */
const monthsEnNum = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** «01.12.2026» → «December 1, 2026»; інакше null. */
function formatCertDate(iso: string): string | null {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(iso.trim());
  if (!m) return null;
  const month = monthsEnNum[Number(m[2]) - 1];
  if (!month) return null;
  return `${month} ${Number(m[1])}, ${m[3]}`;
}

/** «N год» / «N год / X ЄКТС» → англійською; інакше null. */
function formatHours(uk: string): string | null {
  const m = /^(\d+)\s*год\s*(?:\/\s*([\d.,]+)\s*(?:ЄКТС|ECTS))?$/.exec(uk.trim());
  if (!m) return null;
  return `${m[1]} hours${m[2] ? ` / ${m[2]} ECTS` : ""}`;
}

/**
 * Примітка картки сертифіката: точні збіги + шаблони «N міс.».
 *
 * Структуровані формати перекладаються ДЕТЕРМІНОВАНО, без DeepL: інакше
 * «60 год» стає «60 years», а «15 год» — «3:00 p.m.». Мапа лишається
 * запасним варіантом для нетипових приміток.
 */
export function certNoteLabel(note: string, lang: Lang): string {
  if (lang !== "en") return note;

  const parts = note.split(" · ").map((part) => part.trim());
  if (parts.length === 2 && /^підсумковий тест\s*—\s*\d+\s*%$/.test(parts[1])) {
    const date = formatCertDate(parts[0]);
    if (date) {
      const pct = parts[1].replace(/^підсумковий тест\s*—\s*/, "").replace(/\s*%$/, "");
      return `${date} · final test — ${pct}%`;
    }
  }

  const hours = formatHours(note);
  if (hours) return hours;

  const course = /^Підвищення кваліфікації,\s*(.+)$/.exec(note.trim());
  if (course) {
    const rest = formatHours(course[1]) ?? formatHours(course[1].replace(/\s*\/\s*([\d.,]+)\s*ЄКТС$/, " / $1 ECTS"));
    if (rest) return `Professional development, ${rest}`;
  }

  const months = /^(\d+)\s*міс\.,\s*сертифікат$/.exec(note.trim());
  if (months) {
    const n = Number(months[1]);
    return `${n} ${n === 1 ? "month" : "months"}, certificate`;
  }

  const exact = _cn[note];
  if (exact) return exact;
  return note
    .replace(/(\d+)\s*міс\./g, (_m, n: string) => `${n} month${Number(n) === 1 ? "" : "s"}`)
    .replace(/сертифікат/g, "certificate");
}

/** Підпис посилання картки сертифіката. */
export function certHrefLabel(label: string | undefined, lang: Lang): string | undefined {
  if (!label || lang !== "en") return label;
  const drive = /^Переглянути сертифікат \(Google Drive(, JPG)?\)$/.exec(label);
  if (drive) return `View certificate (Google Drive${drive[1] ?? ""})`;
  const coursera = /^Перевірити (сертифікат|спеціалізацію) на Coursera$/.exec(label);
  if (coursera) return `Verify ${coursera[1] === "сертифікат" ? "certificate" : "specialization"} on Coursera`;
  return _ch[label] ?? label;
}

/** Тема форуму (лише для показу; значення в даних лишаються uk). */
export function forumTopicLabel(topic: string, lang: Lang): string {
  if (lang !== "en") return topic;
  return _ft[topic] ?? topic;
}
