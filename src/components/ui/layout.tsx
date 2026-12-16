"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ChevronLeft, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

export function PageHeader({
  title,
  back,
  trailing,
}: {
  title?: string;
  /** Route to go back to; falls back to history. */
  back?: string | true;
  trailing?: ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 bg-bg/90 px-3 backdrop-blur">
      {back ? (
        <button
          type="button"
          aria-label="Back"
          onClick={() => (back === true ? router.back() : router.push(back))}
          className="grid size-10 place-items-center rounded-full bg-surface text-text-primary shadow-[var(--shadow-soft)] hover:bg-layer-1"
        >
          <ChevronLeft className="size-5" />
        </button>
      ) : (
        <span className="size-10" />
      )}
      <h1 className="flex-1 truncate text-center text-[17px] font-bold">{title}</h1>
      {trailing ?? <span className="size-10" />}
    </header>
  );
}

export function Callout({
  tone = "info",
  children,
  className,
}: {
  tone?: "info" | "warning";
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === "warning" ? TriangleAlert : Info;
  return (
    <div
      role={tone === "warning" ? "alert" : "note"}
      className={cn(
        "flex gap-3 rounded-2xl px-4 py-3 text-sm leading-relaxed",
        // Every banner uses the yellow surface; the icon (info vs alert) carries the difference.
        "bg-warning-bg text-warning",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function SectionLabel({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-3 text-[11px] font-bold tracking-[0.14em] text-grey uppercase">
      {children}
    </h2>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-layer-1", className)} aria-hidden />;
}

/** Sticky bottom action area with safe-area padding. */
export function BottomActions({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 mt-auto flex flex-col gap-2 bg-gradient-to-t from-bg via-bg to-bg/0 px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}
