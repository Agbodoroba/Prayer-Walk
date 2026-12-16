"use client";

import { useId, type ReactNode } from "react";
import { WEEKDAY_SHORT } from "@/lib/format";
import { Chip } from "@/components/ui/choice";

/**
 * Prayer time + days card, shared by onboarding and Settings so both read the same.
 * `header` renders above the time row (Settings puts the reminder toggle there).
 */
export function ReminderSchedule({
  time,
  days,
  onTimeChange,
  onToggleDay,
  header,
}: {
  time: string;
  days: number[];
  onTimeChange: (time: string) => void;
  onToggleDay: (day: number) => void;
  header?: ReactNode;
}) {
  const timeId = useId();

  return (
    <div className="rounded-[24px] bg-surface shadow-[var(--shadow-soft)]">
      {header ? <div className="border-b border-stroke">{header}</div> : null}
      <div className="flex items-center justify-between px-4 py-3">
        <label htmlFor={timeId} className="font-medium">
          Time
        </label>
        <input
          id={timeId}
          type="time"
          value={time}
          onChange={(e) => e.target.value && onTimeChange(e.target.value)}
          // Whole value opens the picker, not just the (hidden) native indicator.
          onClick={(e) => e.currentTarget.showPicker?.()}
          // Plain blue text reads as tappable, like the app's text links (4.62:1 on white).
          className="time-pill cursor-pointer rounded-md bg-transparent px-1 text-[17px] font-semibold text-accent tabular-nums outline-none hover:underline focus-visible:ring-2 focus-visible:ring-accent"
        />
      </div>
      <fieldset className="border-t border-stroke px-4 py-3">
        <legend className="sr-only">Days</legend>
        <div className="flex flex-wrap gap-1.5">
          {WEEKDAY_SHORT.map((label, d) => (
            <Chip
              variant="day"
              key={label}
              selected={days.includes(d)}
              onClick={() => onToggleDay(d)}
              className="h-8 px-3 text-[13px]"
            >
              {label}
            </Chip>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
