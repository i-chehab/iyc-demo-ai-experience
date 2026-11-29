/** Absolute origin used for canonical/OG URLs. Override at build time with NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4178").replace(/\/$/, "");
