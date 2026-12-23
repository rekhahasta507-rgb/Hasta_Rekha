"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export default function HeroVisual() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto aspect-[4/5] w-[min(100%,480px)]">
      {/* Outer temple-window outline */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-3.5 rounded-t-full rounded-b-[38px] border border-amber/40"
      />

      {/* Arch — palm lines artwork */}
      <div className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-[24px] border-[1.5px] border-amber bg-mocha">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 42%, rgba(200,121,44,0.20) 0%, transparent 70%)",
          }}
        />
        <motion.div
          className="absolute inset-0"
          animate={reduce ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/hero/palm-lines.png"
            alt="Open palm with glowing golden palmistry lines"
            width={1122}
            height={1402}
            priority
            sizes="(max-width: 768px) 78vw, 480px"
            className="h-full w-full object-cover"
          />
        </motion.div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-2.5 rounded-t-full rounded-b-[14px] border border-amber/50"
        />
      </div>
    </div>
  );
}
