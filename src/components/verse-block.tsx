"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, ChevronDown, Loader2 } from "lucide-react";
import { verifyReference } from "@/lib/scripture";
import type { Translation } from "@/lib/types";
import { cn } from "@/lib/cn";

/**
 * Scripture is visually distinct from AI-written prayer: serif type, tinted
 * surface, reference label and a verification badge. A reference that
 * fails verification never shows text.
 */
export function VerseBlock({ reference, translation }: { reference: string; translation: Translation }) {
  const verse = verifyReference(reference);
  const [open, setOpen] = useState(false);
  const panelId = useId();

  if (!verse) {
    return (
      <div className="flex items-center gap-3 rounded-[24px] bg-surface px-4 py-4 text-sm text-text-secondary" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        We&apos;re checking this reference before showing it.
      </div>
    );
  }

  const licensed = translation !== "KJV";

  return (
    <figure className="rounded-[24px] bg-scripture px-5 pt-5 pb-3">
      <figcaption className="mb-3 flex items-center justify-between gap-3">
        <span className="text-sm font-extrabold text-ink">{verse.ref}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-xs font-bold text-success">
          <BadgeCheck className="size-3.5" aria-hidden />
          Verified reference
        </span>
      </figcaption>
      <blockquote className="font-serif text-[22px] leading-[1.45] text-ink">{verse.text}</blockquote>
      <p className="mt-3 text-xs font-semibold text-text-secondary">
        KJV{licensed ? ` · Open ${verse.ref} in your ${translation} Bible for your translation` : ""}
      </p>
      <div className="mt-2 border-t border-ink/10">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between py-2.5 text-left text-sm font-bold text-ink"
        >
          Why this verse
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {open ? (
            <motion.p
              id={panelId}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden pb-3 text-sm leading-relaxed text-text-secondary"
            >
              {verse.why}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </figure>
  );
}
