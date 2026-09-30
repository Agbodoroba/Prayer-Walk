"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BellOff, Check, ChevronLeft, Hand, Moon, Pause, Play, Plus, Sparkles, Timer, Volume2, X } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { playChime, primeAudio } from "@/lib/chime";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { PrayerGuide, Step } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { SegmentedProgress, TimerRing } from "@/components/ui/progress";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/layout";
import { VerseBlock } from "@/components/verse-block";
import { Pip } from "@/components/pip";
import { Scene } from "@/components/scene";
import { SpeechBubble } from "@/components/speech-bubble";

const MIN_SAVE_SECONDS = 30;

function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    const acquire = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
      } catch {
        /* Not allowed (low battery, background tab). Harmless. */
      }
    };
    const onVisible = () => document.visibilityState === "visible" && void acquire();
    void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [active]);
}

function stepLabel(step: Step, index: number, steps: Step[]) {
  if (step.kind === "opening") return "Thanksgiving";
  if (step.kind === "closing") return "Closing";
  const points = steps.filter((s) => s.kind === "scripture");
  const n = steps.slice(0, index + 1).filter((s) => s.kind === "scripture").length;
  return `Prayer point ${n} of ${points.length}`;
}

export default function PrayPage() {
  const { id } = useParams<{ id: string }>();
  const hydrated = useAppState((s) => s.hydrated);
  const guide = useAppState((s) => s.guides.find((g) => g.id === id));

  if (!hydrated) return <Skeleton className="m-5 h-96" />;
  if (!guide) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
        <h1 className="text-xl font-semibold">We couldn&apos;t find this prayer guide</h1>
        <ButtonLink href="/" className="mt-6">
          Back to today
        </ButtonLink>
      </main>
    );
  }
  return <Session guide={guide} />;
}

function Session({ guide }: { guide: PrayerGuide }) {
  const router = useRouter();
  const steps = guide.steps;

  const [phase, setPhase] = useState<"intro" | "countdown" | "praying">("intro");
  const [count, setCount] = useState(3);
  const [index, setIndex] = useState(0);
  const [stepElapsed, setStepElapsed] = useState(0);
  const [budget, setBudget] = useState(steps[0].seconds);
  const [total, setTotal] = useState(0);
  const [paused, setPaused] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [sound, setSound] = useState(true);
  const startedAt = useRef<string>("");

  const step = steps[index];
  const isLast = index === steps.length - 1;
  const timeUp = stepElapsed >= budget;

  useWakeLock(phase === "praying");

  // 3-2-1 before the first step (Oura "Your session starts in")
  useEffect(() => {
    if (phase !== "countdown") return;
    const t = window.setTimeout(() => {
      if (count > 1) return setCount((c) => c - 1);
      startedAt.current = new Date().toISOString();
      setPhase("praying");
    }, 900);
    return () => window.clearTimeout(t);
  }, [phase, count]);

  // Session clock. Paused while the end-early sheet is open.
  useEffect(() => {
    if (phase !== "praying" || paused || confirmEnd) return;
    const t = window.setInterval(() => {
      setStepElapsed((s) => s + 1);
      setTotal((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, paused, confirmEnd]);

  // Interval bell (Finch pattern): a soft chime when a prompt's time is up, so eyes can stay closed.
  // Keyed by step + budget so "+1 min" re-arms the bell.
  const chimedFor = useRef("");
  useEffect(() => {
    const key = `${index}:${budget}`;
    if (phase === "praying" && timeUp && chimedFor.current !== key) {
      chimedFor.current = key;
      if (sound) playChime();
    }
  }, [phase, timeUp, index, budget, sound]);

  const finish = useCallback(
    (endedEarly: boolean) => {
      if (endedEarly && total < MIN_SAVE_SECONDS) {
        router.replace("/");
        return;
      }
      const session = {
        id: crypto.randomUUID(),
        guideId: guide.id,
        theme: guide.theme,
        startedAt: startedAt.current || new Date().toISOString(),
        endedAt: new Date().toISOString(),
        seconds: total,
        // The step in progress counts: time was spent praying it.
        stepsCompleted: endedEarly ? index + 1 : steps.length,
        totalSteps: steps.length,
        endedEarly,
      };
      actions.recordSession(session);
      actions.setTodayGuide(guide.id);
      router.replace(`/complete/${session.id}`);
    },
    [guide.id, guide.theme, index, router, steps.length, total],
  );

  const goTo = (next: number) => {
    setIndex(next);
    setStepElapsed(0);
    setBudget(steps[next].seconds);
    setPaused(false);
  };

  const next = () => (isLast ? finish(false) : goTo(index + 1));

  const begin = () => {
    primeAudio();
    setPhase("countdown");
  };

  if (phase !== "praying") {
    return (
      <main className="relative flex min-h-dvh flex-col">
        {/* Reflective moments use Tolan's night palette */}
        <Scene night className="pt-3 pb-10">
          <div className="flex h-12 items-center px-3">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Back"
              className="grid size-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="size-5" />
            </button>
          </div>
          <div className="flex flex-col items-center gap-3 px-6 pb-4">
            <SpeechBubble tail="bottom" className="max-w-[250px] text-center">
              Let&apos;s slow down together. I&apos;ll keep time for you.
            </SpeechBubble>
            <Pip mood="calm" size={112} />
          </div>
        </Scene>
        <div className="flex flex-1 flex-col px-6 pt-2">
          <p className="text-[11px] font-bold tracking-[0.14em] text-grey uppercase">{guide.durationMin}-minute guided prayer</p>
          <h1 className="mt-1 font-serif text-[36px] leading-[1.05] text-ink">{guide.theme}</h1>
          <ul className="mt-5 flex flex-col gap-4 rounded-[24px] bg-surface p-5 text-[15px] shadow-[var(--shadow-soft)]">
            {[
              { icon: Moon, text: "Find a quiet place where you won't be interrupted." },
              { icon: BellOff, text: "Silence notifications. We'll keep your screen awake." },
              { icon: Timer, text: "Each prompt has a timer. A soft chime tells you when to move on, so you can pray with your eyes closed." },
              { icon: Hand, text: "No rush. Move ahead early, or add a minute whenever you need." },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-4 text-text-secondary">
                <Icon className="mt-0.5 size-5 shrink-0 text-pink" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Button size="lg" onClick={begin} disabled={phase === "countdown"}>
            Begin prayer
          </Button>
        </div>

        <AnimatePresence>
          {phase === "countdown" ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center"
              style={{ background: "linear-gradient(180deg, #1c1834 0%, #2f2656 60%, #4a3a78 100%)" }}
              role="status"
              aria-live="assertive"
            >
              <p className="text-[11px] font-bold tracking-[0.18em] text-white/70 uppercase">Your prayer begins in</p>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={count}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.2 }}
                  transition={{ duration: 0.3 }}
                  className="mt-4 font-serif text-8xl text-white tabular-nums"
                >
                  {count}
                </motion.span>
              </AnimatePresence>
              <Pip mood="calm" size={84} className="mt-8" />
              <p className="mt-6 max-w-60 text-center text-sm text-white/75">Take a slow breath. Be still, and know that He is God.</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>
    );
  }

  return (
    <main className="flex h-dvh flex-col">
      {/* Top: exit, segmented progress, where you are */}
      <div className="px-4 pt-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmEnd(true)}
            aria-label="End prayer"
            className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-layer-1"
          >
            <X className="size-5" />
          </button>
          <SegmentedProgress
            total={steps.length}
            current={index}
            fraction={stepElapsed / budget}
            label={`Step ${index + 1} of ${steps.length}`}
          />
          <button
            type="button"
            onClick={() => setSound((s) => !s)}
            aria-pressed={sound}
            aria-label={sound ? "Mute chime" : "Unmute chime"}
            className="grid size-10 shrink-0 place-items-center rounded-full text-text-secondary hover:bg-layer-1"
          >
            {sound ? <Volume2 className="size-5" /> : <BellOff className="size-5" />}
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between px-1 text-sm">
          <span className="font-extrabold text-ink">{stepLabel(step, index, steps)}</span>
          <span className="text-grey tabular-nums" aria-label={`Total time ${formatClock(total)}`}>
            {formatClock(total)}
          </span>
        </div>
      </div>

      <div className="relative flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={step.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: paused ? 0.35 : 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex flex-col gap-6 px-5 pt-5 pb-8"
            aria-live="polite"
          >
            <StepContent step={step} guide={guide} />
            <PromptCard prompt={step.prompt} timeUp={timeUp} />
          </motion.article>
        </AnimatePresence>
        {paused ? (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="rounded-full bg-text-primary px-4 py-2 text-sm font-medium text-white">Paused</span>
          </div>
        ) : null}
      </div>

      {/* Controls */}
      <div className="border-t border-stroke px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2">
          <TimerRing fraction={stepElapsed / budget} size={52} done={timeUp}>
            <span className={cn("text-[11px] font-semibold tabular-nums", timeUp ? "text-success" : "text-text-primary")}>
              {timeUp ? "Done" : formatClock(budget - stepElapsed)}
            </span>
          </TimerRing>
          <Button variant="secondary" size="icon" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Resume" : "Pause"}>
            {paused ? <Play className="size-5 fill-current" /> : <Pause className="size-5 fill-current" />}
          </Button>
          <Button
            variant="secondary"
            className="h-11 px-3 text-sm"
            onClick={() => {
              setBudget((b) => Math.max(b, stepElapsed) + 60);
            }}
            aria-label="Add one minute to this prompt"
          >
            <Plus className="size-4" aria-hidden />1 min
          </Button>
          <motion.div
            className="flex-1"
            animate={timeUp ? { scale: [1, 1.03, 1] } : { scale: 1 }}
            transition={timeUp ? { duration: 1.6, repeat: Infinity } : undefined}
          >
            <Button className="w-full" variant={timeUp ? "primary" : "secondary"} onClick={next}>
              {isLast ? "Finish" : timeUp ? "Continue" : "Next"}
            </Button>
          </motion.div>
        </div>
        <p className="sr-only" aria-live="assertive">
          {timeUp ? "Time for this prompt is complete. Continue when you're ready." : ""}
        </p>
      </div>

      <Sheet
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        title="End prayer now?"
        description={
          total >= MIN_SAVE_SECONDS
            ? `Your ${formatClock(total)} of prayer will still be saved.`
            : "Less than 30 seconds so far, so this session won't be recorded."
        }
      >
        <div className="flex flex-col gap-2">
          <Button size="lg" onClick={() => setConfirmEnd(false)}>
            Keep praying
          </Button>
          <Button size="lg" variant="secondary" onClick={() => finish(true)}>
            {total >= MIN_SAVE_SECONDS ? "End and save" : "End prayer"}
          </Button>
        </div>
      </Sheet>
    </main>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-2 text-[11px] font-bold tracking-[0.14em] text-grey uppercase">{children}</h3>;
}

/** Scripture, reflection, AI-written prayer and prompt are each visually distinct. */
function StepContent({ step, guide }: { step: Step; guide: PrayerGuide }) {
  if (step.kind === "opening") {
    return (
      <>
        <div className="flex items-center gap-2 text-accent">
          <Sparkles className="size-5 text-pink" aria-hidden />
          <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">Open with thanksgiving</h2>
        </div>
        <section>
          <Label>Pray</Label>
          <p className="text-[19px] leading-relaxed">{step.pray}</p>
        </section>
      </>
    );
  }
  if (step.kind === "closing") {
    return (
      <>
        <h2 className="text-2xl font-extrabold tracking-tight">Close in faith</h2>
        <section>
          <Label>Declare</Label>
          <p className="text-[19px] leading-relaxed">{step.declaration}</p>
        </section>
      </>
    );
  }
  return (
    <>
      <VerseBlock reference={step.ref} translation={guide.translation} />
      <section>
        <Label>Meditate</Label>
        <p className="font-serif text-[21px] leading-snug text-text-primary italic">{step.meditate}</p>
      </section>
      <section>
        <Label>Pray</Label>
        <p className="text-[18px] leading-relaxed">{step.pray}</p>
      </section>
    </>
  );
}

/**
 * The user's turn to pray. Informational, not interactive: flat panel, no shadow
 * (shadow is reserved for tappable surfaces). The countdown lives only in the
 * control bar's ring, so it isn't repeated here (Crouton / Breathwrk pattern).
 */
function PromptCard({ prompt, timeUp }: { prompt: string; timeUp: boolean }) {
  return (
    <section>
      <h3
        className={cn(
          "mb-2 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase",
          timeUp ? "text-success" : "text-grey",
        )}
      >
        {timeUp ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <Timer className="size-3.5" aria-hidden />}
        {timeUp ? "Time's up. Continue when ready" : "Your turn"}
      </h3>
      <p
        className={cn(
          "rounded-[20px] px-4 py-3.5 text-[17px] leading-relaxed text-ink transition-colors",
          timeUp ? "bg-success-bg" : "bg-[#fff4d6]",
        )}
      >
        {prompt}
      </p>
    </section>
  );
}
