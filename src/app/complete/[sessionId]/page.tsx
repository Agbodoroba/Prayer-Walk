"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BellRing, Bookmark, RotateCcw, Sparkles } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { verifyReference } from "@/lib/scripture";
import { getRhythm } from "@/lib/streak";
import { formatClock, formatTime12 } from "@/lib/format";
import { requestPermission } from "@/lib/notifications";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "@/components/ui/button";
import { Callout, Skeleton } from "@/components/ui/layout";
import { WeekDots } from "@/components/ui/progress";
import { Sheet } from "@/components/ui/sheet";
import { Confetti } from "@/components/confetti";
import { Zoe } from "@/components/zoe";
import { Scene } from "@/components/scene";
import { SpeechBubble } from "@/components/speech-bubble";

export default function CompletePage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const hydrated = useAppState((s) => s.hydrated);
  const sessions = useAppState((s) => s.sessions);
  const guides = useAppState((s) => s.guides);
  const prefs = useAppState((s) => s.prefs);

  const session = sessions.find((s) => s.id === sessionId);
  const guide = guides.find((g) => g.id === session?.guideId);

  // Ask for reminders only after the first prayer, once the value is felt (Headspace pattern).
  const [reminderOpen, setReminderOpen] = useState(false);
  const [time, setTime] = useState(prefs.reminderTime);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!hydrated || prefs.reminderPrompted || !session) return;
    const t = window.setTimeout(() => setReminderOpen(true), 1200);
    return () => window.clearTimeout(t);
  }, [hydrated, prefs.reminderPrompted, session]);

  useEffect(() => {
    if (hydrated && !session) router.replace("/");
  }, [hydrated, session, router]);

  if (!hydrated || !session) return <Skeleton className="m-5 h-96" />;

  const rhythm = getRhythm(sessions);
  const refs = (guide?.steps ?? [])
    .slice(0, session.stepsCompleted)
    .flatMap((s) => (s.kind === "scripture" ? [verifyReference(s.ref)?.ref] : []))
    .filter(Boolean);

  const closeReminder = () => {
    actions.updatePrefs({ reminderPrompted: true });
    setReminderOpen(false);
  };

  const enableReminder = async () => {
    const permission = await requestPermission();
    if (permission === "granted") {
      actions.updatePrefs({ reminderEnabled: true, reminderTime: time, reminderPrompted: true });
      setReminderOpen(false);
    } else {
      setDenied(true);
      actions.updatePrefs({ reminderTime: time });
    }
  };

  return (
    <main className="flex min-h-dvh flex-col">
      {/* Celebration moment: confetti + Zoe cheering (Tolan affirmation reveal) */}
      <Scene className="pt-12 pb-12">
        <Confetti />
        <div className="flex flex-col items-center gap-3 px-6">
          <SpeechBubble tail="bottom" className="max-w-[260px] text-center" delay={0.2}>
            {session.endedEarly
              ? "Every minute with God counts. Thanks for showing up."
              : "Amen! That was beautiful. I'm proud of you."}
          </SpeechBubble>
          <Zoe mood="cheer" size={120} />
        </div>
      </Scene>
      <div className="flex flex-1 flex-col px-5">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="text-center">
          <p className="text-[11px] font-bold tracking-[0.14em] text-grey uppercase">
            {session.endedEarly ? "Time well spent" : "Prayer complete"}
          </p>
          <h1 className="mt-1 text-[30px] font-extrabold tracking-tight">
            You prayed for <span className="tabular-nums text-accent">{formatClock(session.seconds)}</span>
          </h1>
        </motion.div>

        {/* Summary rows (Brick pattern) */}
        <motion.dl
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-6 divide-y divide-stroke rounded-[24px] bg-surface px-5 shadow-[var(--shadow-soft)]"
        >
          <div className="flex justify-between gap-4 py-3.5">
            <dt className="text-text-secondary">Theme</dt>
            <dd className="text-right font-serif text-lg leading-snug text-ink">{session.theme}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3.5">
            <dt className="text-text-secondary">Scriptures prayed</dt>
            <dd className="text-right text-sm font-bold">{refs.length ? refs.join(" · ") : "None yet"}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3.5">
            <dt className="text-text-secondary">Steps</dt>
            <dd className="font-bold tabular-nums">
              {session.stepsCompleted} of {session.totalSteps}
            </dd>
          </div>
        </motion.dl>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-4 rounded-[24px] bg-surface p-5 shadow-[var(--shadow-soft)]"
          aria-label="This week"
        >
          <WeekDots days={rhythm.last7} />
          <p className="mt-4 text-center text-sm font-semibold text-text-secondary">
            {rhythm.daysThisWeek === 1
              ? "Your first day this week. A good beginning."
              : `You've prayed ${rhythm.daysThisWeek} of the last 7 days.`}
          </p>
        </motion.section>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {guide ? (
            <button
              type="button"
              onClick={() => actions.toggleSaved(guide.id)}
              aria-pressed={guide.saved}
              className={cn(
                "flex h-12 items-center justify-center gap-2 rounded-full text-sm font-bold shadow-[var(--shadow-soft)] transition-colors",
                guide.saved ? "bg-pink-bg text-ink" : "bg-surface hover:bg-layer-1",
              )}
            >
              <Bookmark className={cn("size-4", guide.saved && "fill-pink text-pink")} aria-hidden />
              {guide.saved ? "Saved" : "Save this prayer"}
            </button>
          ) : null}
          {guide ? (
            <ButtonLink href={`/pray/${guide.id}`} variant="secondary" className="h-12 text-sm">
              <RotateCcw className="size-4" aria-hidden />
              Pray it again
            </ButtonLink>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2 px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <ButtonLink href="/" size="lg">
          Done
        </ButtonLink>
        <ButtonLink href="/create" size="lg" variant="ghost">
          <Sparkles className="size-4" aria-hidden />
          Prepare tomorrow&apos;s prayer
        </ButtonLink>
      </div>

      <Sheet
        open={reminderOpen}
        onClose={closeReminder}
        title="Pray again tomorrow?"
        description="We'll send a gentle reminder with your prayer ready to start."
      >
        <label className="block">
          <span className="text-sm font-medium text-text-secondary">Remind me at</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value || "07:00")}
            className="mt-2 h-14 w-full rounded-[20px] bg-surface px-5 text-2xl font-extrabold tabular-nums shadow-[var(--shadow-soft)] outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        {denied ? (
          <Callout tone="warning" className="mt-4">
            Notifications are blocked for this site. Turn them on in your browser settings, and your {formatTime12(time)} reminder will start working.
          </Callout>
        ) : null}
        <div className="mt-5 flex flex-col gap-2">
          <Button size="lg" onClick={enableReminder}>
            <BellRing className="size-4" aria-hidden />
            Remind me daily
          </Button>
          <Button size="lg" variant="quiet" onClick={closeReminder}>
            Not now
          </Button>
        </div>
      </Sheet>
    </main>
  );
}
