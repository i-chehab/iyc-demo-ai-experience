"use client";
import type { Lang } from "@/content/kb";
import { rememberLocale } from "@/lib/stores";

/** Switches locale, remembers the choice and keeps the current section (#hash). */
export function LangSwitch({ to, label, aria }: { to: Lang; label: string; aria: string }) {
  return (
    <a
      className="lang-switch"
      href={`/${to}/`}
      hrefLang={to}
      lang={to}
      aria-label={aria}
      onClick={(e) => {
        rememberLocale(to);
        const hash = window.location.hash;
        if (hash) e.currentTarget.href = `/${to}/${hash}`;
      }}
    >
      {label}
    </a>
  );
}
