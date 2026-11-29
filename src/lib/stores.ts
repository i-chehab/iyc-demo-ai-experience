"use client";
/**
 * Tiny external stores shared by the client islands (hero map, assistant,
 * library). Preferences persist in localStorage; the conversation persists in
 * sessionStorage (this tab only). Every storage access is guarded.
 */
import { useSyncExternalStore } from "react";
import type { Lang } from "@/content/kb";

type Listener = () => void;

export interface Store<T> {
  get: () => T;
  getServer: () => T;
  set: (next: T | ((s: T) => T)) => void;
  subscribe: (l: Listener) => () => void;
}

export function createStore<T>(initial: T, onChange?: (s: T) => void): Store<T> {
  let state = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => state,
    getServer: () => initial,
    set(next) {
      const value = typeof next === "function" ? (next as (s: T) => T)(state) : next;
      if (Object.is(value, state)) return;
      state = value;
      onChange?.(state);
      listeners.forEach((l) => l());
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

function readJSON<T>(storage: "local" | "session", key: string): T | null {
  try {
    const s = storage === "local" ? window.localStorage : window.sessionStorage;
    const raw = s.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJSON(storage: "local" | "session", key: string, value: unknown) {
  try {
    const s = storage === "local" ? window.localStorage : window.sessionStorage;
    if (value === null) s.removeItem(key);
    else s.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode, blocked): keep working in memory */
  }
}

/* ---------- Preferences ---------- */

export interface Prefs {
  showTrace: boolean;
  speech: boolean;
  motionPaused: boolean;
}
export const PREFS_KEY = "orrery:prefs";
const DEFAULT_PREFS: Prefs = { showTrace: true, speech: false, motionPaused: false };

export const prefsStore = createStore<Prefs>(DEFAULT_PREFS, (s) => writeJSON("local", PREFS_KEY, s));

/* ---------- Conversation ---------- */

export interface ChatEntry {
  id: number;
  q: string;
}
export interface ChatState {
  entries: ChatEntry[];
  selected: number | null; // entry whose sources are shown; null = latest
}
export const CHAT_KEY = "orrery:chat";
export const MAX_QUESTION = 400;
const MAX_ENTRIES = 40;

export const chatStore = createStore<ChatState>({ entries: [], selected: null }, (s) =>
  writeJSON("session", CHAT_KEY, s.entries.length ? s.entries : null),
);

export function ask(q: string) {
  const text = q.trim().slice(0, MAX_QUESTION);
  if (!text) return;
  chatStore.set((s) => {
    const id = (s.entries.at(-1)?.id ?? 0) + 1;
    return { entries: [...s.entries, { id, q: text }].slice(-MAX_ENTRIES), selected: null };
  });
}

export function resetChat() {
  chatStore.set({ entries: [], selected: null });
}

/* ---------- Library selection ---------- */

export interface LibraryState {
  docId: string;
  lang: Lang | null; // null = page locale
  focus: string | null; // passage id to reveal
  nonce: number;
}
export const libraryStore = createStore<LibraryState>({ docId: "kb-01", lang: null, focus: null, nonce: 0 });

export function openInLibrary(passageId: string, lang: Lang) {
  const docId = passageId.split("-").slice(0, 2).join("-");
  libraryStore.set((s) => ({ docId, lang, focus: passageId, nonce: s.nonce + 1 }));
}

/* ---------- Locale ---------- */

export const LOCALE_KEY = "orrery:locale";
export function rememberLocale(l: Lang) {
  try {
    window.localStorage.setItem(LOCALE_KEY, l);
  } catch {
    /* ignore */
  }
}

/* ---------- One-time hydration from storage ---------- */

let hydrated = false;
export function hydrateStores() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  const p = readJSON<Partial<Prefs>>("local", PREFS_KEY);
  if (p && typeof p === "object") {
    prefsStore.set({
      showTrace: typeof p.showTrace === "boolean" ? p.showTrace : DEFAULT_PREFS.showTrace,
      speech: typeof p.speech === "boolean" ? p.speech : DEFAULT_PREFS.speech,
      motionPaused: typeof p.motionPaused === "boolean" ? p.motionPaused : DEFAULT_PREFS.motionPaused,
    });
  }
  const c = readJSON<ChatEntry[]>("session", CHAT_KEY);
  if (Array.isArray(c)) {
    const entries = c
      .filter((e) => e && typeof e.id === "number" && typeof e.q === "string")
      .map((e) => ({ id: e.id, q: e.q.slice(0, MAX_QUESTION) }))
      .slice(-MAX_ENTRIES);
    if (entries.length) chatStore.set({ entries, selected: null });
  }
}

/* ---------- Media query helper ---------- */

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
