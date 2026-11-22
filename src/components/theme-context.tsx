"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_THEME, THEME_STORAGE_KEY, isTheme, type Theme } from "@/lib/theme";

/**
 * Джерело правди про тему оформлення.
 *
 * ЧОМУ useSyncExternalStore, А НЕ useState + useEffect (переписано
 * 22.11.2026 після живої перевірки):
 *
 * 1. Тема живе в DOM (`data-theme` на <html>) і в localStorage — це
 *    зовнішнє сховище, а не стан React. `useSyncExternalStore` — саме
 *    той API, що читає зовнішнє сховище без розбіжностей.
 * 2. Він дає окремий `getServerSnapshot` (завжди "light"). Сервер і
 *    ПЕРШИЙ клієнтський рендер збігаються, тож React не має приводу
 *    лишати серверний варіант розмітки. Далі, одразу після гідратації,
 *    React сам перечитує справжній знімок і перемальовує — без
 *    `setState` в ефекті (який лінтер забороняє: каскадні рендери).
 * 3. Пастка, яку це лікує: коли стан ініціалізували з DOM (`useState(
 *    readDomTheme)`), сервер малював «світлу» кнопку, клієнт — «темну»,
 *    React бачив розбіжність і МОВЧКИ лишав серверний текст. Кнопка
 *    назавжди казала «Увімкнути темну тему» в темній темі.
 */

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  // Інша вкладка змінила тему — підхоплюємо.
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      const next = isTheme(e.newValue) ? e.newValue : DEFAULT_THEME;
      document.documentElement.setAttribute("data-theme", next);
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  return isTheme(attr) ? attr : DEFAULT_THEME;
}

/** SSR не має document: серверний HTML завжди світлий, а інлайн-скрипт
 *  у layout.tsx коригує його ДО першого малювання. */
function getServerSnapshot(): Theme {
  return DEFAULT_THEME;
}

function writeTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    /* приватний режим — просто не зберігаємо */
  }
  listeners.forEach((l) => l());
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((next: Theme) => writeTheme(next), []);

  const toggleTheme = useCallback(() => {
    writeTheme(getSnapshot() === "dark" ? "light" : "dark");
  }, []);

  return { theme, setTheme, toggleTheme };
}
