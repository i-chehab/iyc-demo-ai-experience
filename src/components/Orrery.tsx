"use client";
/**
 * The knowledge map: ten documents on three slow orbits around the index.
 * Pure DOM + SVG + CSS transforms (no WebGL). One requestAnimationFrame loop
 * runs only while the map is on screen, the tab is visible, motion is not
 * paused and the user has not asked for reduced motion.
 */
import { useEffect, useMemo, useRef, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { KB, type Lang } from "@/content/kb";
import { COPY } from "@/content/copy";
import { answerCached } from "@/lib/retrieval";
import { ask, chatStore, hydrateStores, prefsStore, useMediaQuery, useStore } from "@/lib/stores";

const RINGS = [
  { r: 0.19, rps: 1 / 150, start: 90 },
  { r: 0.32, rps: -1 / 210, start: 45 },
  { r: 0.45, rps: 1 / 280, start: 0 },
] as const;

type NodeState = "cited" | "considered" | "idle";

export function Orrery({ locale }: { locale: Lang }) {
  const t = COPY[locale].orrery;
  const stageRef = useRef<HTMLDivElement>(null);
  const angles = useRef<number[]>(RINGS.map((r) => r.start));
  const drag = useRef<{ x: number; base: number[]; moved: boolean; id: number } | null>(null);
  const suppressClick = useRef(false);

  const prefs = useStore(prefsStore);
  const chat = useStore(chatStore);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => hydrateStores(), []);

  // Which documents the selected (or latest) answer cited or considered.
  const states = useMemo(() => {
    const map = new Map<string, NodeState>();
    const entry = chat.entries.find((e) => e.id === chat.selected) ?? chat.entries.at(-1);
    if (!entry) return map;
    const a = answerCached(entry.q);
    for (const s of a.trace) map.set(s.docId, "considered");
    for (const s of a.sources) map.set(s.docId, "cited");
    return map;
  }, [chat]);

  // Write ring angles to CSS custom properties (React never renders these).
  const paint = () => {
    const el = stageRef.current;
    if (!el) return;
    angles.current.forEach((a, i) => el.style.setProperty(`--r${i}`, `${a.toFixed(2)}deg`));
  };

  useEffect(() => {
    paint();
    const el = stageRef.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let visible = true;
    const shouldRun = () => visible && !document.hidden && !prefs.motionPaused && !reduced;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!drag.current?.moved) angles.current = angles.current.map((a, i) => (a + RINGS[i]!.rps * 360 * dt) % 360);
      paint();
      raf = shouldRun() ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const kick = () => {
      if (!raf && shouldRun()) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      kick();
    });
    io.observe(el);
    const onVis = () => kick();
    document.addEventListener("visibilitychange", onVis);
    kick();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [prefs.motionPaused, reduced]);

  // Horizontal drag turns the rings; vertical movement is left to page scroll (touch-action: pan-y).
  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, base: [...angles.current], moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dir = locale === "ar" ? -1 : 1;
    angles.current = d.base.map((a, i) => a + dir * dx * (i % 2 ? -0.35 : 0.35));
    paint();
  };
  const endDrag = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 50);
    }
    drag.current = null;
  };

  const onAsk = (q: string) => {
    if (suppressClick.current) return;
    ask(q);
    const target = document.getElementById("assistant");
    target?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    document.getElementById("question")?.focus({ preventScroll: true });
  };

  const motionOff = prefs.motionPaused || reduced;

  return (
    <div className="orrery-wrap">
      <div
        ref={stageRef}
        className="orrery"
        role="group"
        aria-label={t.group}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        data-active={states.size > 0 ? "true" : "false"}
      >
        <svg className="orrery-bg" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
          <defs>
            <radialGradient id="orrery-core" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(16)">
              <stop offset="0" stopColor="#F6D9A0" />
              <stop offset="0.45" stopColor="#E2AE5A" stopOpacity="0.55" />
              <stop offset="1" stopColor="#E2AE5A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle r="16" fill="url(#orrery-core)" className="orrery-halo" />
          {RINGS.map((ring, i) => (
            <circle key={i} r={ring.r * 100} className={`orrery-ring ring-${i}`} />
          ))}
          <circle r="48.5" className="orrery-ticks" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r1 = i % 6 === 0 ? 46.2 : 47.3;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r1}
                y1={Math.sin(a) * r1}
                x2={Math.cos(a) * 48.5}
                y2={Math.sin(a) * 48.5}
                className="orrery-tick"
              />
            );
          })}
        </svg>

        {RINGS.map((ring, ri) => {
          const docs = KB.filter((d) => d.cluster === ri);
          return (
            <div key={ri} className="orbit" style={{ "--rr": `var(--r${ri})` } as CSSProperties}>
              {docs.map((d, k) => {
                const deg = (k / docs.length) * 360;
                const rad = (deg * Math.PI) / 180;
                const x = 50 + Math.cos(rad) * ring.r * 100;
                const y = 50 + Math.sin(rad) * ring.r * 100;
                const state = states.get(d.id) ?? "idle";
                const stateLabel = state === "cited" ? ` (${t.cited})` : state === "considered" ? ` (${t.considered})` : "";
                return (
                  <div key={d.id} className="orbit-item" data-state={state} data-ring={ri}>
                    <span
                      className="ray"
                      aria-hidden="true"
                      style={{ width: `${ring.r * 100}%`, transform: `rotate(${deg}deg)` }}
                    />
                    <button
                      type="button"
                      className="node"
                      style={{ left: `${x}%`, top: `${y}%` }}
                      onClick={() => onAsk(d.question[locale])}
                      aria-label={`${d.title[locale]}${stateLabel}. ${t.ask}: ${d.question[locale]}`}
                      data-doc={d.id}
                    >
                      <span className="node-dot" aria-hidden="true" />
                      <span className="node-label" aria-hidden="true">
                        {d.short[locale]}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          );
        })}

        <div className="orrery-core" aria-hidden="true">
          <span>{t.core}</span>
        </div>
      </div>
      <button
        type="button"
        className="btn-quiet orrery-toggle"
        aria-pressed={motionOff}
        onClick={() => prefsStore.set((p) => ({ ...p, motionPaused: !p.motionPaused }))}
        disabled={reduced}
      >
        <span aria-hidden="true" className="toggle-glyph">
          {motionOff ? "▶" : "❚❚"}
        </span>
        {t.pause}
      </button>
    </div>
  );
}
