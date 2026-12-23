"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

interface PlanetMount {
  key: "guru" | "shani" | "surya" | "budha" | "shukra" | "chandra";
  left: string;
  top: string;
}

const PLANET_MOUNTS: PlanetMount[] = [
  { key: "guru", left: "59.7%", top: "50.8%" },
  { key: "shani", left: "49.3%", top: "49.4%" },
  { key: "surya", left: "40.6%", top: "51.8%" },
  { key: "budha", left: "32.8%", top: "57.2%" },
  { key: "shukra", left: "60.9%", top: "71.2%" },
  { key: "chandra", left: "38.4%", top: "75.2%" },
];

export default function HeroVisual() {
  const reduce = useReducedMotion();
  const { t } = useI18n();

  return (
    <motion.div
      className="relative mx-auto aspect-[4/5] w-[85vw] max-w-[380px] md:w-full md:max-w-[600px] lg:max-w-[650px]"
      style={{ mixBlendMode: "screen" }}
      animate={reduce ? undefined : { y: [0, -6, 0] }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
    >
      <Image
        src="/hero/graha-palm.png"
        alt={t.hero.imageAlt}
        width={920}
        height={1150}
        priority
        sizes="(max-width: 767px) 85vw, 650px"
        className="h-full w-full object-contain object-bottom"
        style={{
          filter: "contrast(1.15) brightness(0.95)",
          WebkitMaskImage:
            "radial-gradient(ellipse 50% 62% at 50% 62%, #000 72%, rgba(0,0,0,0.85) 88%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 50% 62% at 50% 62%, #000 72%, rgba(0,0,0,0.85) 88%, transparent 100%)",
        }}
      />

      {/* HTML planet mount labels — desktop only, fading in one by one */}
      {PLANET_MOUNTS.map((mount, i) => (
        <motion.span
          key={mount.key}
          initial={reduce ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduce ? { duration: 0 } : { duration: 0.5, delay: 0.25 + i * 0.14 }}
          style={{ left: mount.left, top: mount.top }}
          className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-medium tracking-wider text-champagne md:block"
        >
          {t.hero.planets[mount.key]}
        </motion.span>
      ))}
    </motion.div>
  );
}
