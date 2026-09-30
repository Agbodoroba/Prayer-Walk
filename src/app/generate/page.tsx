"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Loader2, X } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { GENERATION_STAGES, GenerationError, generateGuide } from "@/lib/generator";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "@/components/ui/button";
import { BottomActions } from "@/components/ui/layout";
import { Pip } from "@/components/pip";
import { Scene } from "@/components/scene";
import { SpeechBubble } from "@/components/speech-bubble";

type Status = { kind: "running" } | { kind: "error"; reason: "offline" | "service" };

export default function GeneratePage() {
  const router = useRouter();
  const hydrated = useAppState((s) => s.hydrated);
  const request = useAppState((s) => s.pendingRequest);
  const translation = useAppState((s) => s.prefs.translation);
  const guides = useAppState((s) => s.guides);

  const [stage, setStage] = useState(0);
  const [status, setStatus] = useState<Status>({ kind: "running" });
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const base = request?.deeperOf ? guides.find((g) => g.id === request.deeperOf) : undefined;

  useEffect(() => {
    if (hydrated && !request) router.replace("/create");
  }, [hydrated, request, router]);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const slowTimer = window.setTimeout(() => setSlow(true), 7000);

    generateGuide(request, translation, {
      onStage: setStage,
      signal: controller.signal,
      variant: attempt,
      base,
    })
      .then((guide) => {
        actions.addGuide(guide);
        router.replace(`/guide/${guide.id}`);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setStatus({ kind: "error", reason: err instanceof GenerationError ? err.reason : "service" });
      })
      .finally(() => window.clearTimeout(slowTimer));

    return () => {
      controller.abort();
      window.clearTimeout(slowTimer);
    };
    // `base` is derived from `request`; re-running on guide list changes would restart generation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request, translation, attempt, router]);

  const retry = () => {
    setStage(0);
    setSlow(false);
    setStatus({ kind: "running" });
    setAttempt((a) => a + 1);
  };

  const fallback = guides.find((g) => g.saved) ?? guides[0];

  if (!request) return null;

  if (status.kind === "error") {
    return (
      <main className="flex min-h-dvh flex-col">
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <SpeechBubble tail="bottom" className="max-w-[270px]">
            {status.reason === "offline"
              ? "Hmm, I can't reach the prayer service. Are you offline?"
              : "Oh no, the prayer service didn't answer me in time."}
          </SpeechBubble>
          <Pip mood="concerned" size={120} className="mt-3" />
          <h1 className="mt-6 text-2xl font-extrabold tracking-tight" role="alert">
            We couldn&apos;t prepare your prayer guide.
          </h1>
          <p className="mt-2 text-text-secondary">You can try again, or pray with a guide you already have.</p>
        </div>
        {/* Two real paths forward (Klarna pattern), never a dead end */}
        <BottomActions>
          <Button size="lg" onClick={retry}>
            Retry
          </Button>
          {fallback ? (
            <ButtonLink size="lg" variant="secondary" href={`/guide/${fallback.id}`}>
              <span className="truncate">
                Use {fallback.saved ? "saved" : "recent"} guide: {fallback.theme}
              </span>
            </ButtonLink>
          ) : (
            <ButtonLink size="lg" variant="secondary" href="/create">
              Choose a different theme
            </ButtonLink>
          )}
        </BottomActions>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <Scene className="pt-3 pb-12">
        <div className="flex h-12 items-center justify-end px-3">
          <button
            type="button"
            onClick={() => router.replace("/create")}
            aria-label="Stop and go back"
            className="grid size-10 place-items-center rounded-full bg-surface shadow-[var(--shadow-soft)] hover:bg-layer-1"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex flex-col items-center gap-3 px-6">
          <SpeechBubble tail="bottom" className="font-semibold" key={stage}>
            {GENERATION_STAGES[Math.min(stage, GENERATION_STAGES.length - 1)]}…
          </SpeechBubble>
          <Pip mood="thinking" size={116} />
        </div>
      </Scene>

      <div className="flex flex-1 flex-col px-6 pt-2">
        <p className="text-[11px] font-bold tracking-[0.14em] text-grey uppercase">
          {base ? "Going deeper into" : "Preparing"} a {request.durationMin}-minute prayer
        </p>
        <h1 className="mt-1 font-serif text-[34px] leading-tight text-ink">{request.theme.replace("#fail", "").trim()}</h1>
        {request.focus ? <p className="mt-1 text-text-secondary">Focus: {request.focus}</p> : null}

        {/* Named stages make the verification step visible (Wabi / Noom pattern) */}
        <ol className="mt-6 flex flex-col gap-4 rounded-[24px] bg-surface p-5 shadow-[var(--shadow-soft)]" aria-live="polite">
          {GENERATION_STAGES.map((label, i) => {
            const state = i < stage ? "done" : i === stage ? "active" : "pending";
            return (
              <motion.li
                key={label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: state === "pending" ? 0.45 : 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4"
              >
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full",
                    state === "done" && "bg-lime text-white",
                    state === "active" && "bg-pink-bg text-ink",
                    state === "pending" && "bg-layer-1",
                  )}
                  aria-hidden
                >
                  {state === "done" ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : state === "active" ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : null}
                </span>
                <span className={cn("text-base", state === "active" ? "font-bold" : "text-text-secondary")}>
                  {label}
                  <span className="sr-only">: {state === "done" ? "complete" : state === "active" ? "in progress" : "waiting"}</span>
                </span>
              </motion.li>
            );
          })}
        </ol>

        {slow ? (
          <p className="mt-8 rounded-2xl bg-layer-1 px-4 py-3 text-sm text-text-secondary" role="status">
            This is taking longer than usual. You can keep waiting or{" "}
            <button type="button" className="font-medium text-accent underline" onClick={retry}>
              retry
            </button>
            .
          </p>
        ) : null}
      </div>

      <p className="px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-grey">
        While you wait, take a slow breath and quiet your heart.
      </p>
    </main>
  );
}
