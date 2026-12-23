"use client";

import Image from "next/image";
import Link from "next/link";
import { KeyboardEvent, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

export type PalmLineId = "life" | "head" | "heart" | "fate";

interface LineGeometry {
  id: PalmLineId;
  d: string;
  labelLeft: string;
  labelTop: string;
}

// Coordinates match public/palm/engraved-palm.png (920x1150, thumb on the left).
// Render fate first so horizontal heart/head lines stay clickable at their centers.
const LINE_PATHS: LineGeometry[] = [
  {
    id: "fate",
    d: "M 468 806 C 466 710, 462 606, 456 516",
    labelLeft: "56%",
    labelTop: "68%",
  },
  {
    id: "heart",
    d: "M 600 572 C 540 560, 446 544, 376 512",
    labelLeft: "53%",
    labelTop: "45.5%",
  },
  {
    id: "head",
    d: "M 340 602 C 414 606, 504 622, 582 648",
    labelLeft: "53%",
    labelTop: "57.2%",
  },
  {
    id: "life",
    d: "M 338 612 C 398 648, 428 726, 394 804",
    labelLeft: "36%",
    labelTop: "65%",
  },
];

export default function PalmLinesExplorer() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState<PalmLineId>("life");

  const activeLine = t.palmExplorer.lines[selected];
  const activeGeometry = LINE_PATHS.find((l) => l.id === selected) ?? LINE_PATHS[0];
  const lineOrder: PalmLineId[] = ["life", "head", "heart", "fate"];

  const onLineKeyDown = (e: KeyboardEvent<SVGGElement>, id: PalmLineId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <section id="palm-lines" className="scroll-mt-24 bg-champagne">
      <div className="mx-auto max-w-6xl px-4 py-12 lg:py-[72px]">
        <h2 className="font-display text-4xl text-mocha">{t.palmExplorer.title}</h2>
        <span className="mt-3 block h-0.5 w-10 bg-amber" aria-hidden />
        <p className="mt-3 text-[16px] leading-[1.6] text-[#3B2C1F]">{t.palmExplorer.subtitle}</p>

        <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Engraved palm + SVG overlay directly on champagne background (no card, no stacking isolation) */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative aspect-[4/5] w-[85vw] max-w-[380px] lg:h-[560px] lg:w-[448px] lg:max-w-none">
              <Image
                src="/palm/engraved-palm.png"
                alt={t.palmExplorer.svgAria}
                width={920}
                height={1150}
                loading="lazy"
                sizes="(max-width: 1023px) 85vw, 448px"
                className="h-full w-full object-contain"
                style={{ mixBlendMode: "multiply" }}
              />

              <svg
                viewBox="0 0 920 1150"
                className="absolute inset-0 h-full w-full select-none"
                role="group"
                aria-label={t.palmExplorer.svgAria}
              >
                {LINE_PATHS.map((line) => {
                  const isActive = selected === line.id;
                  const meta = t.palmExplorer.lines[line.id];
                  return (
                    <g
                      key={line.id}
                      role="button"
                      tabIndex={0}
                      aria-label={meta.name}
                      aria-pressed={isActive}
                      onClick={() => setSelected(line.id)}
                      onKeyDown={(e) => onLineKeyDown(e, line.id)}
                      className="cursor-pointer focus:outline-none"
                    >
                      {/* Wide invisible 24px tap target */}
                      <path
                        d={line.d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={24}
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        pointerEvents="stroke"
                      />
                      {isActive ? (
                        <motion.path
                          key={`${line.id}-active`}
                          d={line.d}
                          pathLength={1}
                          fill="none"
                          stroke="#C8792C"
                          strokeWidth={5}
                          vectorEffect="non-scaling-stroke"
                          strokeLinecap="round"
                          strokeDasharray="1"
                          initial={reduce ? { strokeDashoffset: 0 } : { strokeDashoffset: 1 }}
                          animate={{ strokeDashoffset: 0 }}
                          transition={
                            reduce ? { duration: 0 } : { duration: 0.8, ease: "easeInOut" }
                          }
                        />
                      ) : (
                        <path
                          d={line.d}
                          fill="none"
                          stroke="#5B4632"
                          strokeOpacity={0.3}
                          strokeWidth={3}
                          vectorEffect="non-scaling-stroke"
                          strokeLinecap="round"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Small label beside the active line */}
              <motion.span
                key={`label-${selected}`}
                initial={reduce ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={reduce ? { duration: 0 } : { duration: 0.25 }}
                style={{ left: activeGeometry.labelLeft, top: activeGeometry.labelTop }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#C8792C] bg-[#FFFBF0] px-2.5 py-0.5 text-xs font-semibold text-[#3B2C1F]"
              >
                {activeLine.name}
              </motion.span>
            </div>
          </div>

          {/* Line selector pills + active explanation + CTA */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap gap-2.5" role="group" aria-label={t.palmExplorer.title}>
              {lineOrder.map((id) => {
                const isActive = selected === id;
                const item = t.palmExplorer.lines[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelected(id)}
                    aria-pressed={isActive}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8792C] ${
                      isActive
                        ? "border-[#5B4632] bg-[#5B4632] text-[#FFFBF0]"
                        : "border-[#C8792C] bg-[#FFFBF0] text-[#3B2C1F] hover:bg-paper"
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-2xl border border-[#DDC48A] bg-[#FFFBF0] p-6">
              <h3 className="font-display text-[24px] font-semibold text-[#3B2C1F]">
                {activeLine.name}
              </h3>
              <p className="mt-2 text-[16px] leading-[1.6] text-[#3B2C1F]">{activeLine.desc}</p>
              <Link
                href="/book"
                className="mt-6 inline-block rounded-full bg-mocha px-6 py-3 text-sm font-semibold text-champagne transition-colors hover:bg-mocha-deep"
              >
                {t.palmExplorer.cta}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
