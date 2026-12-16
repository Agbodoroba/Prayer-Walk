"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Zoe's line of dialogue: white bubble, soft shadow, little tail (Tolan chat bubble). */
export function SpeechBubble({
  children,
  tail = "bottom-left",
  className,
  delay = 0,
}: {
  children: ReactNode;
  tail?: "bottom-left" | "left" | "bottom";
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 26, delay }}
      className={cn(
        "relative rounded-[20px] bg-surface px-4 py-3 text-[15px] leading-snug text-text-primary shadow-[var(--shadow-soft)]",
        className,
      )}
    >
      {children}
      <span
        aria-hidden
        className={cn(
          "absolute size-3.5 rotate-45 rounded-[3px] bg-surface",
          tail === "bottom-left" && "-bottom-1.5 left-7",
          tail === "bottom" && "-bottom-1.5 left-1/2 -translate-x-1/2",
          tail === "left" && "top-1/2 -left-1.5 -translate-y-1/2",
        )}
      />
    </motion.div>
  );
}
