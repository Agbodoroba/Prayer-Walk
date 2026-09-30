"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export type PipMood = "happy" | "calm" | "cheer" | "thinking" | "concerned";

const BODY: Array<[number, number, number]> = [
  [60, 36, 18],
  [38, 44, 17],
  [82, 44, 17],
  [27, 64, 16],
  [93, 64, 16],
  [32, 88, 17],
  [88, 88, 17],
  [60, 100, 22],
  [60, 68, 36],
];

/**
 * Pip: Selah's guide. A fluffy cloud-lamb with a sprout, playing the role
 * Tolan's character plays: a friendly face for key moments. Original artwork.
 */
export function Pip({ mood = "happy", size = 120, className }: { mood?: PipMood; size?: number; className?: string }) {
  const reduce = useReducedMotion();
  const armsUp = mood === "cheer";

  return (
    <motion.svg
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      className={cn("overflow-visible", className)}
      role="img"
      aria-label="Pip, your prayer guide"
      animate={reduce ? undefined : mood === "cheer" ? { y: [0, -10, 0] } : { y: [0, -3, 0] }}
      transition={{ duration: mood === "cheer" ? 0.7 : 3.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* ground shadow */}
      <ellipse cx="60" cy="134" rx="30" ry="5" fill="rgb(35 38 58 / 0.14)" />

      {/* feet */}
      <ellipse cx="46" cy="126" rx="10" ry="6.5" fill="var(--ink)" />
      <ellipse cx="74" cy="126" rx="10" ry="6.5" fill="var(--ink)" />

      {/* fluffy body: shade layer, then light layer */}
      <g fill="#e6dfcc">
        {BODY.map(([x, y, r], i) => (
          <circle key={`s${i}`} cx={x} cy={y + 3} r={r} />
        ))}
      </g>
      <g fill="#fffdf7">
        {BODY.map(([x, y, r], i) => (
          <circle key={`b${i}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <ellipse cx="46" cy="40" rx="9" ry="5" fill="#ffffff" opacity="0.9" />

      {/* arms */}
      <motion.ellipse
        cx="13"
        cy="86"
        rx="7"
        ry="12"
        fill="#fffdf7"
        stroke="#e2dccb"
        strokeWidth="1.5"
        style={{ originX: 0.5, originY: 0.12 }}
        animate={{ rotate: armsUp ? 150 : 12 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      />
      <motion.ellipse
        cx="107"
        cy="86"
        rx="7"
        ry="12"
        fill="#fffdf7"
        stroke="#e2dccb"
        strokeWidth="1.5"
        style={{ originX: 0.5, originY: 0.12 }}
        animate={{ rotate: armsUp ? -150 : -12 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
      />

      {/* sprout */}
      <path d="M60 22 C60 16 60 12 60 8" stroke="var(--grass-dark)" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M60 11 C52 4 44 8 46 13 C50 16 56 14 60 11Z" fill="var(--grass)" />
      <path d="M60 9 C67 1 76 4 74 10 C70 14 64 12 60 9Z" fill="var(--grass)" />

      <Face mood={mood} />
    </motion.svg>
  );
}

function Face({ mood }: { mood: PipMood }) {
  const ink = "var(--ink)";
  return (
    <g>
      {/* blush */}
      <circle cx="38" cy="80" r="6" fill="var(--pink)" opacity="0.45" />
      <circle cx="82" cy="80" r="6" fill="var(--pink)" opacity="0.45" />

      {mood === "calm" ? (
        <>
          <path d="M42 70 Q48 75 54 70" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M66 70 Q72 75 78 70" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "cheer" ? (
        <>
          <path d="M42 72 Q48 64 54 72" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M66 72 Q72 64 78 72" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <ellipse cx="48" cy={mood === "thinking" ? 67 : 69} rx="4.8" ry="6.2" fill={ink} />
          <ellipse cx="72" cy={mood === "thinking" ? 67 : 69} rx="4.8" ry="6.2" fill={ink} />
          <circle cx={mood === "thinking" ? 50 : 49.5} cy={mood === "thinking" ? 64 : 66.5} r="1.7" fill="#fff" />
          <circle cx={mood === "thinking" ? 74 : 73.5} cy={mood === "thinking" ? 64 : 66.5} r="1.7" fill="#fff" />
        </>
      )}

      {mood === "concerned" ? (
        <>
          <path d="M42 61 L53 56" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M78 61 L67 56" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M53 86 Q60 81 67 86" stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "thinking" ? (
        <ellipse cx="62" cy="85" rx="3.5" ry="3" fill={ink} />
      ) : mood === "cheer" ? (
        <path d="M51 81 Q60 94 69 81 Z" fill={ink} />
      ) : (
        <path d="M52 82 Q60 89 68 82" stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none" />
      )}
    </g>
  );
}
