"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

interface Point {
  x: number;
  y: number;
}

interface LineLayout {
  width: number;
  height: number;
  d: string;
}

function buildPalmCurvePath(points: Point[]): string {
  const [p0, p1, p2] = points;
  const horizontal = Math.abs(p2.x - p0.x) >= Math.abs(p2.y - p0.y);

  if (horizontal) {
    const dx1 = p1.x - p0.x;
    const dx2 = p2.x - p1.x;
    const amp = 12;
    return [
      `M ${p0.x} ${p0.y}`,
      `C ${p0.x + dx1 * 0.35} ${p0.y - amp}, ${p1.x - dx1 * 0.35} ${p1.y + amp}, ${p1.x} ${p1.y}`,
      `C ${p1.x + dx2 * 0.35} ${p1.y - amp}, ${p2.x - dx2 * 0.35} ${p2.y + amp}, ${p2.x} ${p2.y}`,
    ].join(" ");
  }

  const dy1 = p1.y - p0.y;
  const dy2 = p2.y - p1.y;
  const amp = 12;
  return [
    `M ${p0.x} ${p0.y}`,
    `C ${p0.x + amp} ${p0.y + dy1 * 0.35}, ${p1.x - amp} ${p1.y - dy1 * 0.35}, ${p1.x} ${p1.y}`,
    `C ${p1.x + amp} ${p1.y + dy2 * 0.35}, ${p2.x - amp} ${p2.y - dy2 * 0.35}, ${p2.x} ${p2.y}`,
  ].join(" ");
}

function MoonPhaseShapes({ phase }: { phase: 0 | 1 | 2 }) {
  if (phase === 0) {
    return <path d="M 32 6 A 26 26 0 0 1 32 58 A 13 26 0 0 0 32 6 Z" fill="#F4D9A0" />;
  }
  if (phase === 1) {
    return <path d="M 32 6 A 26 26 0 0 1 32 58 Z" fill="#F4D9A0" />;
  }
  return <circle cx="32" cy="32" r="26" fill="#F4D9A0" />;
}

function MoonIcon({
  phase,
  animateFill,
  delay,
  reduce,
}: {
  phase: 0 | 1 | 2;
  animateFill: boolean;
  delay: number;
  reduce: boolean;
}) {
  const glowId = "hr-moon-amber-glow";

  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 overflow-visible" aria-hidden="true">
      {phase === 2 && (
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="56%" stopColor="#C8792C" stopOpacity="0.45" />
            <stop offset="82%" stopColor="#C8792C" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#C8792C" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}

      {phase === 2 && (
        <motion.circle
          cx="32"
          cy="32"
          r="38"
          fill={`url(#${glowId})`}
          className="motion-reduce:!opacity-100"
          initial={reduce ? { opacity: 1 } : { opacity: 0 }}
          animate={reduce || animateFill ? { opacity: 1 } : { opacity: 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.45, delay: delay + 0.05 }}
        />
      )}

      {/* Mocha disc keeps the curved amber line behind the moon */}
      <circle cx="32" cy="32" r="26" fill="#5B4632" />

      {/* Champagne phase renders statically for reduced-motion, or fills when the line reaches it */}
      {reduce ? (
        <g key="static">
          <MoonPhaseShapes phase={phase} />
        </g>
      ) : (
        <motion.g
          key="anim"
          className="motion-reduce:!opacity-100 motion-reduce:![clip-path:none]"
          initial={{ opacity: 0.15, clipPath: "inset(100% 0% 0% 0%)" }}
          animate={
            animateFill
              ? { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }
              : { opacity: 0.15, clipPath: "inset(100% 0% 0% 0%)" }
          }
          transition={{ duration: 0.45, delay, ease: "easeOut" }}
        >
          <MoonPhaseShapes phase={phase} />
        </motion.g>
      )}

      <circle
        cx="32"
        cy="32"
        r="26"
        fill="none"
        stroke={phase === 2 ? "#C8792C" : "#5B4632"}
        strokeWidth="1.5"
      />
    </svg>
  );
}

const MOON_DELAYS = [0, 0.55, 1.0] as const;

export default function HowItWorks() {
  const { t, lang } = useI18n();
  const framerReduce = useReducedMotion();
  const [mqlReduce, setMqlReduce] = useState(false);
  const reduce = Boolean(framerReduce || mqlReduce);
  const containerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [lineLayout, setLineLayout] = useState<LineLayout | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.3 });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMqlReduce(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const cRect = container.getBoundingClientRect();
    if (cRect.width === 0 || cRect.height === 0) return;

    const pts: Point[] = [];
    for (let i = 0; i < 3; i++) {
      const el = slotRefs.current[i];
      if (!el) return;
      const r = el.getBoundingClientRect();
      pts.push({
        x: Math.round((r.left - cRect.left + r.width / 2) * 10) / 10,
        y: Math.round((r.top - cRect.top + r.height / 2) * 10) / 10,
      });
    }

    setLineLayout({
      width: Math.round(cRect.width),
      height: Math.round(cRect.height),
      d: buildPalmCurvePath(pts),
    });
  }, []);

  useEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => measure());
    ro.observe(container);
    return () => ro.disconnect();
  }, [measure, lang]);

  return (
    <section id="how" className="scroll-mt-24 bg-paper">
      <div className="mx-auto max-w-6xl px-4 py-12 lg:py-[72px]">
        <h2 className="font-display text-4xl text-mocha">{t.how.title}</h2>
        <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />

        <div
          ref={containerRef}
          className="relative mt-10 grid grid-cols-1 gap-8 md:grid-cols-3"
        >
          {lineLayout && (
            <svg
              viewBox={`0 0 ${lineLayout.width} ${lineLayout.height}`}
              className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
              aria-hidden
            >
              <motion.path
                d={lineLayout.d}
                pathLength={1}
                fill="none"
                stroke="#C8792C"
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="1"
                className="motion-reduce:[stroke-dashoffset:0!important]"
                initial={reduce ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                animate={reduce || isInView ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                transition={reduce ? { duration: 0 } : { duration: 1.15, ease: "easeInOut" }}
              />
            </svg>
          )}

          {t.how.steps.map((s, i) => {
            const phase = (i <= 2 ? i : 2) as 0 | 1 | 2;
            return (
              <div key={i} className="relative z-10 flex items-start gap-5 md:block">
                <div
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  className="relative z-10 h-16 w-16 shrink-0"
                >
                  <div className="h-16 w-16 transition-transform duration-200 hover:-translate-y-1 active:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0">
                    <MoonIcon
                      phase={phase}
                      animateFill={isInView}
                      delay={MOON_DELAYS[phase]}
                      reduce={reduce}
                    />
                  </div>
                </div>

                <div className="pt-0.5 md:pt-0">
                  <p className="text-xs font-semibold text-[#5B4632] md:mt-4">
                    <span className="sr-only">Step </span>
                    {i + 1}
                  </p>
                  <h3 className="mt-1 font-display text-[22px] font-semibold leading-snug text-[#3B2C1F]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[17px] leading-[1.6] text-[#3B2C1F]">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
