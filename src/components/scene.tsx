"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Scalloped cloud edge that hands a scene off to the paper below (Tolan plan card). */
export function CloudEdge({ className, fill = "var(--bg)" }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 400 40" preserveAspectRatio="none" className={cn("block h-8 w-full", className)} aria-hidden>
      <path
        d="M0 40 V26 C18 10 40 10 54 22 C66 6 96 4 110 20 C124 8 150 8 162 22 C176 4 210 4 222 20 C236 8 262 8 274 22 C290 6 320 6 332 20 C346 10 372 8 386 22 C392 18 396 18 400 20 V40 Z"
        fill={fill}
      />
    </svg>
  );
}

function Cloud({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden
      className={cn("absolute", className)}
      animate={reduce ? undefined : { x: [0, 14, 0] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <div className="relative h-8 w-24">
        <span className="absolute bottom-0 left-0 h-6 w-24 rounded-full bg-white/85" />
        <span className="absolute bottom-2 left-4 size-10 rounded-full bg-white/85" />
        <span className="absolute bottom-1 left-12 size-8 rounded-full bg-white/85" />
      </div>
    </motion.div>
  );
}

function Stars() {
  const stars = [
    [8, 12], [22, 30], [40, 8], [58, 22], [74, 10], [88, 28], [15, 52], [66, 44], [92, 58], [34, 40], [50, 60], [80, 70],
  ];
  return (
    <div aria-hidden className="absolute inset-0">
      {stars.map(([x, y], i) => (
        <span
          key={i}
          className="absolute size-1 animate-pulse rounded-full bg-white"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.37}s`, opacity: 0.4 + (i % 3) * 0.2 }}
        />
      ))}
    </div>
  );
}

/**
 * The bright "world" behind hero moments: sky, drifting clouds, rolling hills.
 * `night` is the reflective variant (Tolan's Insights and Oracle screens).
 */
export function Scene({
  children,
  className,
  night,
  hills = true,
  edge = true,
}: {
  children?: ReactNode;
  className?: string;
  night?: boolean;
  hills?: boolean;
  edge?: boolean;
}) {
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        background: night
          ? "linear-gradient(180deg, #1c1834 0%, #2f2656 60%, #4a3a78 100%)"
          : "linear-gradient(180deg, var(--sky-top) 0%, var(--sky-bottom) 78%)",
      }}
    >
      {night ? (
        <Stars />
      ) : (
        <>
          <Cloud className="top-10 -left-4" />
          <Cloud className="top-24 right-2 scale-75" delay={3} />
          <div aria-hidden className="absolute -top-10 right-10 size-28 rounded-full bg-white/40 blur-2xl" />
        </>
      )}

      {hills ? (
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-28 w-full" aria-hidden>
          <path d="M0 70 C80 30 160 40 230 62 C300 84 350 50 400 44 V120 H0Z" fill={night ? "#3b2f63" : "var(--grass-dark)"} />
          <path d="M0 88 C70 60 150 64 220 84 C290 104 340 80 400 76 V120 H0Z" fill={night ? "#2a2249" : "var(--grass)"} />
          {!night ? (
            <g>
              <circle cx="70" cy="80" r="3" fill="var(--sun)" />
              <circle cx="300" cy="86" r="2.5" fill="var(--pink)" />
              <circle cx="330" cy="92" r="2.5" fill="#ffffff" />
            </g>
          ) : null}
        </svg>
      ) : null}

      <div className="relative">{children}</div>
      {edge ? <CloudEdge className="absolute inset-x-0 -bottom-px" /> : null}
    </div>
  );
}
