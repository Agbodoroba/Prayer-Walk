import type { PrayerSession } from "./types";

export function dayKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, n: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export interface DayCell {
  key: string;
  date: Date;
  prayed: boolean;
  isToday: boolean;
}

/**
 * Consistency is measured over a rolling window ("5 of the last 7 days")
 * rather than a fragile consecutive chain, so one missed day never resets
 * progress to zero.
 */
export function getRhythm(sessions: PrayerSession[], now = new Date()) {
  const prayedDays = new Set(sessions.map((s) => dayKey(new Date(s.startedAt))));
  const todayKey = dayKey(now);

  const window = (days: number): DayCell[] =>
    Array.from({ length: days }, (_, i) => {
      const date = addDays(now, i - (days - 1));
      const key = dayKey(date);
      return { key, date, prayed: prayedDays.has(key), isToday: key === todayKey };
    });

  const last7 = window(7);

  // Consecutive days, counting from today (or yesterday if today isn't done yet).
  let streak = 0;
  let cursor = prayedDays.has(todayKey) ? now : addDays(now, -1);
  while (prayedDays.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  const totalSeconds = sessions.reduce((sum, s) => sum + s.seconds, 0);
  const prayedToday = prayedDays.has(todayKey);
  const prayedYesterday = prayedDays.has(dayKey(addDays(now, -1)));

  return {
    last7,
    last28: window(28),
    daysThisWeek: last7.filter((d) => d.prayed).length,
    streak,
    totalMinutes: Math.round(totalSeconds / 60),
    totalSessions: sessions.length,
    prayedToday,
    /** True when there's history but the user skipped yesterday and hasn't prayed today. */
    returning: sessions.length > 0 && !prayedToday && !prayedYesterday,
  };
}
