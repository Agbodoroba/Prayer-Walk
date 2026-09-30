"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { DayCell } from "@/lib/streak";
import { WEEKDAY_INITIALS } from "@/lib/format";

/** Story-style segmented bar (Ahead, Deepstash). `fraction` fills the active segment. */
export function SegmentedProgress({
  total,
  current,
  fraction = 0,
  label,
}: {
  total: number;
  current: number;
  fraction?: number;
  label: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      className="flex w-full gap-1"
    >
      {Array.from({ length: total }, (_, i) => {
        const fill = i < current ? 1 : i === current ? Math.min(fraction, 1) : 0;
        return (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-layer-2">
            <div
              className="h-full origin-left rounded-full bg-accent transition-transform duration-500 ease-linear"
              style={{ transform: `scaleX(${fill})` }}
            />
          </div>
        );
      })}
    </div>
  );
}

export function TimerRing({
  fraction,
  size = 56,
  stroke = 4,
  done,
  children,
}: {
  fraction: number;
  size?: number;
  stroke?: number;
  done?: boolean;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--layer-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={done ? "var(--success)" : "var(--accent-1)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(Math.max(fraction, 0), 1))}
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Calm week tracker (Calm, Alta): filled dot per day prayed, ring on today. */
export function WeekDots({ days }: { days: DayCell[] }) {
  return (
    <ol className="flex justify-between" aria-label="Prayer days this week">
      {days.map((d, i) => (
        <li key={d.key} className="flex flex-col items-center gap-1.5">
          <span className={cn("text-xs font-bold", d.isToday ? "text-ink" : "text-grey")}>
            {WEEKDAY_INITIALS[d.date.getDay()]}
          </span>
          <motion.span
            initial={false}
            animate={{ scale: d.prayed ? 1 : 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 30, delay: i * 0.03 }}
            className={cn(
              "grid size-8 place-items-center rounded-full",
              d.prayed ? "bg-lime text-white" : "bg-layer-1",
              d.isToday && !d.prayed && "border-2 border-dashed border-ink/40 bg-transparent",
            )}
          >
            {d.prayed ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
            <span className="sr-only">
              {d.date.toDateString()}: {d.prayed ? "prayed" : "not yet"}
            </span>
          </motion.span>
        </li>
      ))}
    </ol>
  );
}
