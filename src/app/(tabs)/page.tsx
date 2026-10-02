"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Bookmark, Check, Clock, Play, Sparkles } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { useOnboardingGuard } from "@/lib/use-onboarding-guard";
import { getRhythm, dayKey } from "@/lib/streak";
import { randomTheme, themeOfTheDay } from "@/lib/generator";
import { formatLongDate, greeting } from "@/lib/format";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionLabel, Skeleton } from "@/components/ui/layout";
import { WeekDots } from "@/components/ui/progress";
import { Pip, type PipMood } from "@/components/pip";
import { Scene } from "@/components/scene";
import { SpeechBubble } from "@/components/speech-bubble";
import { ActionCardButton, ActionCardLink, PipPicksArt, WriteArt } from "@/components/action-card";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } };

export default function HomePage() {
  const ready = useOnboardingGuard();
  const router = useRouter();
  const prefs = useAppState((s) => s.prefs);
  const guides = useAppState((s) => s.guides);
  const sessions = useAppState((s) => s.sessions);
  const todayGuideId = useAppState((s) => s.todayGuideId);

  if (!ready) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-72 rounded-none" />
        <Skeleton className="mx-5 h-48" />
      </div>
    );
  }

  const now = new Date();
  const rhythm = getRhythm(sessions, now);
  const todayGuide = guides.find((g) => g.id === todayGuideId);
  const todaySessions = sessions.filter((s) => dayKey(new Date(s.startedAt)) === dayKey(now));
  // Completion belongs to the guide that was actually prayed, not to whatever the card shows now.
  const cardPrayed = todayGuide ? todaySessions.some((s) => s.guideId === todayGuide.id) : false;
  const suggestion = themeOfTheDay(now);
  const theme = todayGuide ? todayGuide.theme : suggestion;
  const saved = guides.filter((g) => g.saved);

  const prepare = (t: string) => {
    actions.setPendingRequest({ theme: t, durationMin: prefs.durationMin, testament: prefs.testament });
    router.push("/generate");
  };

  // Pip speaks for the app at the key moment of the day (Tolan pattern).
  const pip: { mood: PipMood; line: string } = cardPrayed
    ? { mood: "cheer", line: "That was beautiful. Pray it again anytime, or rest in it." }
    : rhythm.returning
      ? { mood: "happy", line: "Ready when you are. No catching up needed, just today." }
      : todayGuide
        ? { mood: "happy", line: "Your prayer is ready. Shall we begin?" }
        : { mood: "thinking", line: "I picked a theme for today. Want to pray it with me?" };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col pb-6">
      <Scene className="pt-10 pb-14">
        <motion.header variants={item} className="px-5">
          <p className="text-[11px] font-bold tracking-[0.14em] text-ink/60 uppercase">{formatLongDate(now)}</p>
          <h1 className="mt-1 text-[30px] leading-tight font-extrabold tracking-tight text-ink">
            {greeting(now)}
            {prefs.name ? `, ${prefs.name}` : ""}
          </h1>
        </motion.header>
        <div className="mt-5 flex items-end gap-2 px-4">
          <Pip mood={pip.mood} size={120} className="shrink-0" />
          <SpeechBubble tail="left" className="mb-20 max-w-[210px]" delay={0.25}>
            {pip.line}
          </SpeechBubble>
        </div>
      </Scene>

      <div className="-mt-6 flex flex-col gap-5 px-5">
        {/* Today's prayer: one paper card, one primary action */}
        <motion.section
          variants={item}
          aria-labelledby="today-title"
          className="relative rounded-[24px] bg-surface p-5 shadow-[var(--shadow-soft)]"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold tracking-[0.14em] text-grey uppercase">Today&apos;s prayer</p>
            {cardPrayed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-ink">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
                Prayed
              </span>
            ) : !todayGuide ? (
              <span className="rounded-full bg-pink-bg px-2.5 py-1 text-xs font-bold text-ink">Suggested</span>
            ) : null}
          </div>
          <h2 id="today-title" className="mt-2 font-serif text-[32px] leading-[1.1] text-ink">
            {theme}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold text-text-secondary">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-layer-1 px-3 py-1">
              <Clock className="size-3.5" aria-hidden />
              {todayGuide ? todayGuide.durationMin : prefs.durationMin} min
            </span>
            {todayGuide ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-layer-1 px-3 py-1">
                <BookOpen className="size-3.5" aria-hidden />
                {todayGuide.steps.filter((s) => s.kind === "scripture").length} Scriptures
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex flex-col gap-1">
            {todayGuide ? (
              <ButtonLink href={`/pray/${todayGuide.id}`} size="lg">
                <Play className="size-4 fill-current" aria-hidden />
                {cardPrayed ? "Pray again" : "Start prayer"}
              </ButtonLink>
            ) : (
              <Button size="lg" onClick={() => prepare(suggestion)}>
                <Sparkles className="size-4" aria-hidden />
                Prepare this prayer
              </Button>
            )}
            {todayGuide ? (
              <Link href={`/guide/${todayGuide.id}`} className="py-2 text-center text-sm font-bold text-accent hover:underline">
                Preview the guide
              </Link>
            ) : null}
          </div>
        </motion.section>

        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          <ActionCardLink href="/create" art={<WriteArt />} title="Your theme" hint="Write your own" action="add" />
          <ActionCardButton
            onClick={() => prepare(randomTheme(theme))}
            art={<PipPicksArt />}
            title="Surprise me"
            hint="Pip picks one"
            action="go"
          />
        </motion.div>

        <motion.section
          variants={item}
          aria-labelledby="week-title"
          className="rounded-[24px] bg-surface p-5 shadow-[var(--shadow-soft)]"
        >
          <div className="mb-4 flex items-baseline justify-between">
            <h2 id="week-title" className="text-[17px] font-extrabold">
              Your week
            </h2>
            <p className="text-sm font-semibold text-text-secondary">{rhythm.daysThisWeek} of the last 7 days</p>
          </div>
          <WeekDots days={rhythm.last7} />
        </motion.section>

        {saved.length > 0 ? (
          <motion.section variants={item} aria-labelledby="saved-title">
            <SectionLabel id="saved-title">Saved prayers</SectionLabel>
            <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
              {saved.map((g) => (
                <li key={g.id} className="snap-start">
                  <Link
                    href={`/guide/${g.id}`}
                    className="flex h-36 w-44 flex-col justify-between rounded-[22px] bg-scripture p-4 transition-transform active:scale-[0.98]"
                  >
                    <Bookmark className="size-4 fill-pink text-pink" aria-hidden />
                    <span>
                      <span className="line-clamp-2 font-serif text-xl leading-snug text-ink">{g.theme}</span>
                      <span className="text-xs font-semibold text-ink/60">{g.durationMin} min</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.section>
        ) : null}
      </div>
    </motion.div>
  );
}
