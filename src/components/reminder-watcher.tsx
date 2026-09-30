"use client";

import { useEffect } from "react";
import { actions, useAppState } from "@/lib/store";
import { dayKey } from "@/lib/streak";
import { getPermission } from "@/lib/notifications";

/**
 * Frontend stand-in for scheduled push. While the app is open it fires the
 * daily reminder once at the chosen time. A native build would hand this
 * schedule to the OS instead.
 */
export function ReminderWatcher() {
  const prefs = useAppState((s) => s.prefs);
  const lastReminderDay = useAppState((s) => s.lastReminderDay);
  const prayedToday = useAppState((s) =>
    s.sessions.some((x) => dayKey(new Date(x.startedAt)) === dayKey(new Date())),
  );

  useEffect(() => {
    if (!prefs.reminderEnabled || getPermission() !== "granted") return;

    const check = () => {
      const now = new Date();
      const today = dayKey(now);
      if (lastReminderDay === today || prayedToday) return;
      if (!prefs.reminderDays.includes(now.getDay())) return;
      const [h, m] = prefs.reminderTime.split(":").map(Number);
      if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;

      new Notification("Ready when you are", {
        body: `Your ${prefs.durationMin}-minute prayer is prepared.`,
        tag: "daily-prayer",
      });
      actions.markReminderSent(today);
    };

    check();
    const id = window.setInterval(check, 30_000);
    return () => window.clearInterval(id);
  }, [prefs, lastReminderDay, prayedToday]);

  return null;
}
