"use client";
import type { Lang } from "@/content/kb";
import { rememberLocale } from "@/lib/locale-memory";

/**
 * Switches locale on the same page, remembers the choice and keeps the current
 * section (#hash). `path` is the page slug below /{locale}/, e.g. "docs/".
 */
export function LangSwitch({ to, path = "", label, aria, className = "lang-switch" }: { to: Lang; path?: string; label: string; aria?: string; className?: string }) {
  return (
    <a
      className={className}
      href={`/${to}/${path}`}
      hrefLang={to}
      lang={to}
      aria-label={aria}
      onClick={(e) => {
        rememberLocale(to);
        const hash = window.location.hash;
        if (hash) e.currentTarget.href = `/${to}/${path}${hash}`;
      }}
    >
      {label}
    </a>
  );
}
