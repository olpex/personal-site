"use client";

import { useTheme } from "@/components/theme-context";
import { useLang } from "@/components/lang-context";
import { t } from "@/lib/ui-strings";

/**
 * Перемикач теми — іконка в шапці, поруч із перемикачем мови.
 *
 * ЧОМУ ОДНА КНОПКА, А НЕ ПАРА «світла / темна»: пара з'їдає 60+px у
 * шапці, де на 320px уже тісно (там навігація скролиться горизонтально).
 * Іконка показує ТЕ, ЩО СТАНЕТЬСЯ після натискання (сонце в темній темі
 * = «перейти на світлу»), і це ж читає скрінрідер через aria-label.
 *
 * ПАСТКА, ЯКУ ТУТ ОБІЙДЕНО (спіймана живою перевіркою 22.11.2026):
 * спершу іконку й aria-label малювали з `theme` у стані, ініціалізованому
 * з DOM. Сервер віддавав «світлу» кнопку, клієнт — «темну», React бачив
 * розбіжність гідратації й мовчки лишав СЕРВЕРНИЙ варіант: у темній темі
 * кнопка назавжди казала «Увімкнути темну тему». Лікування два:
 *   • `useTheme` тепер читає тему через useSyncExternalStore з окремим
 *     серверним знімком — розбіжності немає взагалі;
 *   • видимість іконок усе одно йде від CSS `[data-theme]` на <html>,
 *     тобто правильна вже на першому кадрі, ще до гідратації.
 *
 * Висота h-11 збігається з пунктами навігації та перемикачем мови —
 * шапка не сіпається.
 */
export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const { lang } = useLang();

  const isDark = theme === "dark";
  const label = isDark ? t("themeToLight", lang) : t("themeToDark", lang);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      data-no-highlight
      className={`group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-accent-soft ${
        compact ? "border-l border-line/70" : ""
      }`}
    >
      {/* Місяць — видно у СВІТЛІЙ темі: натиснув → стане темно. */}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="theme-icon theme-icon-moon absolute inset-0 m-auto h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.5 14.2A8.6 8.6 0 1 1 9.8 3.5a6.9 6.9 0 0 0 10.7 10.7Z" />
      </svg>

      {/* Сонце — видно в ТЕМНІЙ темі: натиснув → стане світло. */}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="theme-icon theme-icon-sun absolute inset-0 m-auto h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.6v2.2M12 19.2v2.2M4.2 12H2M22 12h-2.2M5.9 5.9 4.4 4.4M19.6 19.6l-1.5-1.5M18.1 5.9l1.5-1.5M4.4 19.6l1.5-1.5" />
      </svg>
    </button>
  );
}
