"use client";

import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Bookmark, BookOpen, Clock, Layers, Play } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { verifyReference } from "@/lib/scripture";
import { CATEGORIES } from "@/lib/scripture";
import { formatMinutes } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Step } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { BottomActions, Callout, PageHeader, Skeleton } from "@/components/ui/layout";

function stepTitle(step: Step) {
  if (step.kind === "opening") return "Opening thanksgiving";
  if (step.kind === "closing") return "Closing declaration";
  return verifyReference(step.ref)?.ref ?? "Checking reference…";
}

function stepSummary(step: Step) {
  if (step.kind === "opening") return step.prompt;
  if (step.kind === "closing") return step.prompt;
  return step.meditate;
}

export default function GuidePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const hydrated = useAppState((s) => s.hydrated);
  const guide = useAppState((s) => s.guides.find((g) => g.id === id));

  if (!hydrated) return <Skeleton className="m-5 h-96" />;

  if (!guide) {
    return (
      <main className="flex min-h-dvh flex-col">
        <PageHeader back="/" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <h1 className="text-xl font-extrabold">This prayer guide isn&apos;t on this device</h1>
          <p className="mt-2 text-text-secondary">Guides are stored on the device where they were created.</p>
          <ButtonLink href="/create" className="mt-6">
            Create a new prayer
          </ButtonLink>
        </div>
      </main>
    );
  }

  const scriptureCount = guide.steps.filter((s) => s.kind === "scripture").length;
  const canGoDeeper = guide.durationMin < 60;

  const goDeeper = () => {
    actions.setPendingRequest({
      theme: guide.theme,
      focus: guide.focus,
      durationMin: Math.min(guide.durationMin * 2, 60),
      testament: guide.testament,
      deeperOf: guide.id,
    });
    router.push("/generate");
  };

  return (
    <main className="paper-contours flex min-h-dvh flex-col">
      <PageHeader
        back="/"
        trailing={
          <button
            type="button"
            onClick={() => actions.toggleSaved(guide.id)}
            aria-pressed={guide.saved}
            aria-label={guide.saved ? "Remove from saved" : "Save this prayer"}
            className="grid size-10 place-items-center rounded-full bg-surface shadow-[var(--shadow-soft)] hover:bg-layer-1"
          >
            <Bookmark className={cn("size-5", guide.saved ? "fill-pink text-pink" : "text-text-primary")} />
          </button>
        }
      />

      <div className="px-5 pb-6">
        <span className="inline-flex rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
          {CATEGORIES[guide.category].label}
        </span>
        <h1 className="mt-3 font-serif text-[38px] leading-[1.05] text-ink">{guide.theme}</h1>
        {guide.focus ? <p className="mt-1 text-text-secondary">Focus: {guide.focus}</p> : null}

        <dl className="mt-5 flex flex-wrap gap-2 text-sm font-semibold text-text-secondary [&>div]:rounded-full [&>div]:bg-surface [&>div]:px-3 [&>div]:py-1.5 [&>div]:shadow-[var(--shadow-soft)]">
          <div className="flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden />
            <dt className="sr-only">Length</dt>
            <dd>{guide.durationMin} min</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <BookOpen className="size-4" aria-hidden />
            <dt className="sr-only">Scriptures</dt>
            <dd>{scriptureCount} Scriptures</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Layers className="size-4" aria-hidden />
            <dt className="sr-only">Translation</dt>
            <dd>{guide.translation}</dd>
          </div>
        </dl>

        {guide.notes.map((n) => (
          <Callout key={n.kind} tone="warning" className="mt-5">
            {n.message}
          </Callout>
        ))}

        <h2 className="mt-8 mb-4 text-[22px] font-extrabold tracking-tight">Your prayer path</h2>
        <ol className="relative flex flex-col rounded-[24px] bg-surface p-5 shadow-[var(--shadow-soft)]">
          {guide.steps.map((step, i) => (
            <motion.li
              key={step.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {i < guide.steps.length - 1 ? (
                <span className="absolute top-9 bottom-1 left-[15px] w-0.5 rounded-full bg-layer-1" aria-hidden />
              ) : null}
              {/* Diamond step marker (Tolan "Your path" timeline) */}
              <span className="relative grid size-8 shrink-0 place-items-center">
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-1 rotate-45 rounded-[6px] border-2",
                    step.kind === "scripture" ? "border-pink bg-pink-bg" : "border-ink bg-surface",
                  )}
                />
                <span className="relative text-xs font-extrabold text-ink">{i + 1}</span>
              </span>
              <div className="flex-1 pt-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className={cn("font-bold", step.kind === "scripture" && "font-serif text-lg font-medium text-ink")}>{stepTitle(step)}</p>
                  <span className="shrink-0 text-xs text-grey tabular-nums">{formatMinutes(step.seconds)}</span>
                </div>
                <p className="mt-0.5 text-sm text-text-secondary">{stepSummary(step)}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      <BottomActions>
        <ButtonLink href={`/pray/${guide.id}`} size="lg">
          <Play className="size-4 fill-current" aria-hidden />
          Start prayer
        </ButtonLink>
        {canGoDeeper ? (
          <Button variant="ghost" size="lg" onClick={goDeeper}>
            Go deeper: {Math.min(guide.durationMin * 2, 60)} minutes
          </Button>
        ) : null}
      </BottomActions>
    </main>
  );
}
