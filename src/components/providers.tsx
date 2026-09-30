"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { ReminderWatcher } from "./reminder-watcher";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <ReminderWatcher />
    </MotionConfig>
  );
}
