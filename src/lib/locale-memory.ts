/** Remembers the chosen locale (localStorage "orrery:locale"). Tiny on purpose: shipped on every page. */
import type { Lang } from "@/content/kb";

export const LOCALE_KEY = "orrery:locale";
export function rememberLocale(l: Lang) {
  try {
    window.localStorage.setItem(LOCALE_KEY, l);
  } catch {
    /* storage blocked: the URL still carries the locale */
  }
}
