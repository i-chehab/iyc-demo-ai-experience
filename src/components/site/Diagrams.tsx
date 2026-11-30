/**
 * Code-generated knowledge visuals (server-rendered SVG/HTML, no JavaScript).
 * Drawn from the real knowledge base, so counts and labels can't drift from it.
 */
import { KB, PASSAGES, type Lang } from "@/content/kb";

const CLUSTER_NAMES: Record<Lang, string[]> = {
  en: ["Support & about", "Orders & money", "Studio & care"],
  ar: ["الدعم والتعريف", "الطلبات والمدفوعات", "الاستوديو والعناية"],
};
const RADII = [92, 152, 212];
const STARTS = [-90, -60, -30];

/**
 * Static knowledge map: ten documents on three rings around the index.
 * The interactive, rotating version lives in the demo; this one is a figure.
 */
export function StaticKnowledgeMap({ locale, highlight = [], idPrefix = "km" }: { locale: Lang; highlight?: string[]; idPrefix?: string }) {
  const size = 480;
  const c = size / 2;
  const byCluster = [0, 1, 2].map((k) => KB.filter((d) => d.cluster === k));
  const title = locale === "ar" ? "خريطة المعرفة: 10 مستندات على ثلاث حلقات" : "Knowledge map: 10 documents on three rings";
  const desc = byCluster
    .map((docs, k) => `${CLUSTER_NAMES[locale][k]}: ${docs.map((d) => d.title[locale]).join(locale === "ar" ? "، " : ", ")}`)
    .join(locale === "ar" ? ". " : ". ");
  return (
    <figure className="static-map">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-labelledby={`${idPrefix}-t ${idPrefix}-d`} className="static-map-svg">
        <title id={`${idPrefix}-t`}>{title}</title>
        <desc id={`${idPrefix}-d`}>{desc}</desc>
        <defs>
          <radialGradient id={`${idPrefix}-core`}>
            <stop offset="0%" stopColor="#E2AE5A" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E2AE5A" stopOpacity="0" />
          </radialGradient>
        </defs>
        {RADII.map((r, k) => (
          <circle key={r} cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeOpacity={0.18 + k * 0.04} strokeDasharray={k === 1 ? "2 5" : undefined} />
        ))}
        <circle cx={c} cy={c} r={46} fill={`url(#${idPrefix}-core)`} />
        <circle cx={c} cy={c} r={11} fill="#E2AE5A" />
        <text x={c} y={c + 34} textAnchor="middle" className="sm-core">
          {locale === "ar" ? "الفهرس" : "INDEX"}
        </text>
        {byCluster.map((docs, k) =>
          docs.map((d, i) => {
            const ang = ((STARTS[k]! + (360 / docs.length) * i) * Math.PI) / 180;
            const x = c + RADII[k]! * Math.cos(ang);
            const y = c + RADII[k]! * Math.sin(ang);
            const lit = highlight.includes(d.id);
            const below = y > c - 4;
            return (
              <g key={d.id} className={lit ? "sm-node is-lit" : "sm-node"}>
                <line x1={c} y1={c} x2={x} y2={y} stroke="currentColor" strokeOpacity={lit ? 0.5 : 0.07} strokeWidth={lit ? 1.4 : 1} />
                <circle cx={x} cy={y} r={lit ? 9 : 6.5} fill={lit ? "#E2AE5A" : "#17191E"} stroke={lit ? "#84561C" : "none"} />
                <text x={x} y={below ? y + 24 : y - 15} textAnchor="middle" className="sm-label">
                  {d.short[locale]}
                </text>
                <text x={x} y={below ? y + 38 : y - 29} textAnchor="middle" className="sm-code">
                  {d.code}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      <figcaption>
        <ul className="sm-legend">
          {byCluster.map((docs, k) => (
            <li key={k}>
              <span className="sm-ring" data-ring={k} aria-hidden="true" />
              <span className="sm-legend-name">{CLUSTER_NAMES[locale][k]}</span>{" "}
              <span className="muted">
                ({docs.length} {locale === "ar" ? "مستندات" : docs.length === 1 ? "document" : "documents"})
              </span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/** Library counts computed from the knowledge base (the source of truth for "10 documents / 26 passages"). */
export const LIBRARY_STATS = { docs: KB.length, passages: PASSAGES.length };

/** A labelled step flow drawn with HTML/CSS (logical properties, so it mirrors for RTL). */
export function Flow({ steps, label, variant = "row" }: { steps: { k: string; t: string; d: string; tag?: string }[]; label: string; variant?: "row" | "col" }) {
  return (
    <ol className={`flow flow-${variant}`} aria-label={label}>
      {steps.map((s, i) => (
        <li key={s.t} className="flow-step">
          <span className="flow-k mono" aria-hidden="true">
            {s.k || String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="flow-t">{s.t}</h3>
          <p className="flow-d">{s.d}</p>
          {s.tag ? <p className="flow-tag mono">{s.tag}</p> : null}
        </li>
      ))}
    </ol>
  );
}

/** Small honesty label: "Simulated", "Fictional data" or "Illustrative — not implemented". */
export function Label({ kind, children }: { kind: "sim" | "fic" | "ill" | "real"; children: React.ReactNode }) {
  return <span className={`tag tag-${kind}`}>{children}</span>;
}
