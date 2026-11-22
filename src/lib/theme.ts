/**
 * Тема оформлення — спільні константи.
 *
 * Свідомо НЕМАЄ значення «system»: власник у вересні просив біле тло й
 * не хотів, щоб вигляд залежав від налаштувань ОС. Перемикач має рівно
 * два стани, і вибір людини зберігається між відвідуваннями.
 *
 * Ключ сховища той самий за стилем, що й у мови (`oparashchuk:lang`),
 * щоб усі налаштування сайту лежали в одному просторі імен.
 */
export const THEME_STORAGE_KEY = "oparashchuk:theme";

export type Theme = "light" | "dark";

export const DEFAULT_THEME: Theme = "light";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}
