"use client";

import Link from "next/link";
import { useState, KeyboardEvent } from "react";
import { useI18n } from "@/lib/i18n";

export type PalmLineId = "life" | "head" | "heart" | "fate";

interface LineGeometry {
  id: PalmLineId;
  d: string;
  labelX: number;
  labelY: number;
}

const LINE_PATHS: LineGeometry[] = [
  {
    id: "heart",
    d: "M 220 174 C 192 168, 154 166, 116 148",
    labelX: 168,
    labelY: 164,
  },
  {
    id: "head",
    d: "M 102 184 C 136 188, 174 198, 212 214",
    labelX: 132,
    labelY: 190,
  },
  {
    id: "life",
    d: "M 102 184 C 132 214, 144 254, 134 294",
    labelX: 122,
    labelY: 254,
  },
  {
    id: "fate",
    d: "M 164 296 C 166 264, 166 234, 164 206",
    labelX: 165,
    labelY: 258,
  },
];

export default function PalmLinesExplorer() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<PalmLineId>("life");

  const activeLine = t.palmExplorer.lines[selected];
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
          {/* Interactive inline SVG palm */}
          <div className="flex justify-center lg:col-span-5">
            <div className="w-full max-w-[320px] rounded-2xl border border-[#DDC48A] bg-[#FFFBF0] p-4 sm:p-6">
              <svg
                viewBox="0 0 300 340"
                className="h-auto w-full select-none"
                role="img"
                aria-label={t.palmExplorer.svgAria}
              >
                {/* Open palm silhouette */}
                <path
                  d="M 108 312 L 106 266 C 92 252, 74 232, 62 214 C 52 199, 62 184, 76 192 L 96 208 L 96 122 C 96 106, 118 106, 118 122 L 118 164 L 126 92 C 128 74, 150 76, 148 94 L 146 158 L 158 84 C 160 66, 182 68, 180 86 L 176 158 L 188 100 C 192 84, 212 88, 208 106 L 198 176 C 212 182, 224 196, 222 220 C 220 250, 204 274, 198 312 Z"
                  fill="#FBF4E2"
                  stroke="#5B4632"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Four tappable palm lines */}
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
                      className="cursor-pointer focus:outline-none focus-visible:opacity-100"
                    >
                      {/* Wide invisible touch/click target */}
                      <path
                        d={line.d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={16}
                        strokeLinecap="round"
                        pointerEvents="stroke"
                      />
                      <path
                        d={line.d}
                        fill="none"
                        stroke={isActive ? "#C8792C" : "#5B4632"}
                        strokeOpacity={isActive ? 1 : 0.45}
                        strokeWidth={isActive ? 5 : 3}
                        strokeLinecap="round"
                      />
                      <circle
                        cx={line.labelX}
                        cy={line.labelY}
                        r={isActive ? 5 : 3.5}
                        fill={isActive ? "#C8792C" : "#5B4632"}
                        fillOpacity={isActive ? 1 : 0.55}
                      />
                    </g>
                  );
                })}
              </svg>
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
