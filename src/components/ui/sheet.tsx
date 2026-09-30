"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Hide the close button when the sheet must be answered explicitly. */
  dismissible?: boolean;
}

/** Bottom sheet dialog: Esc closes, focus moves in and is restored on close. */
export function Sheet({ open, onClose, title, description, children, dismissible = true }: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("button, [href], input, select, textarea")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) onClose();
      if (e.key !== "Tab" || !panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>("button:not([disabled]), [href], input, select, textarea");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open, onClose, dismissible]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            className="absolute inset-0 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismissible ? onClose : undefined}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative w-full max-w-[440px] rounded-t-[28px] bg-bg px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 38 }}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-layer-2" aria-hidden />
            <div className="mb-5 flex items-start gap-3">
              <div className="flex-1">
                <h2 id={titleId} className="text-xl font-extrabold tracking-tight">
                  {title}
                </h2>
                {description ? <div className="mt-1.5 text-[15px] text-text-secondary">{description}</div> : null}
              </div>
              {dismissible ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="grid size-9 place-items-center rounded-full bg-surface text-text-secondary shadow-[var(--shadow-soft)] hover:bg-layer-1"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </button>
              ) : null}
            </div>
            {children}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
