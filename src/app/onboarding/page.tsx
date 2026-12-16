"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenText, ChevronLeft, Sparkles, Timer } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { DURATIONS, TRANSLATIONS, type Translation } from "@/lib/types";
import { WEEKDAY_SHORT } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Zoe } from "@/components/zoe";
import { Scene } from "@/components/scene";
import { SpeechBubble } from "@/components/speech-bubble";
import { cn } from "@/lib/cn";
import { Chip, OptionCard } from "@/components/ui/choice";
import { BottomActions, Callout } from "@/components/ui/layout";

const DURATION_COPY: Record<(typeof DURATIONS)[number], string> = {
  10: "A focused daily rhythm",
  15: "Room to linger",
  30: "A deeper daily session",
  60: "An hour of prayer",
};

const TRANSLATION_COPY: Record<Translation, string> = {
  KJV: "King James Version: full text shown",
  NKJV: "New King James Version",
  NIV: "New International Version",
  ESV: "English Standard Version",
  NLT: "New Living Translation",
};

const STEPS = ["welcome", "duration", "time", "translation"] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const prefs = useAppState((s) => s.prefs);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [name, setName] = useState(prefs.name);
  const [durationMin, setDuration] = useState(prefs.durationMin);
  const [reminderTime, setTime] = useState(prefs.reminderTime);
  const [reminderDays, setDays] = useState(prefs.reminderDays);
  const [translation, setTranslation] = useState<Translation>(prefs.translation);

  const go = (delta: number) => {
    setDirection(delta);
    setStep((s) => s + delta);
  };

  const finish = () => {
    actions.updatePrefs({ onboarded: true, name: name.trim(), durationMin, reminderTime, reminderDays, translation });
    router.replace("/");
  };


  const toggleDay = (d: number) =>
    setDays((days) => (days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort()));

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <main className="flex min-h-dvh flex-col">
      <div className={cn("flex h-14 items-center gap-3 px-3", step === 0 && "hidden")}>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Back"
            className="grid size-10 place-items-center rounded-full bg-surface shadow-[var(--shadow-soft)] hover:bg-layer-1"
          >
            <ChevronLeft className="size-5" />
          </button>
        ) : (
          <span className="size-10" />
        )}
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface shadow-inner"
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
        >
          <motion.div
            className="h-full rounded-full bg-pink"
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ type: "spring", stiffness: 300, damping: 35 }}
          />
        </div>
        <span className="size-10" />
      </div>

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.section
          key={current}
          custom={direction}
          initial={{ opacity: 0, x: direction * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -24 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className={cn("flex flex-1 flex-col px-5", step === 0 ? "pt-0" : "pt-6")}
        >
          {current === "welcome" ? (
            <>
              {/* "Introducing Sam" moment from Tolan onboarding, with Selah's own guide */}
              <Scene className="-mx-5 pt-14 pb-10">
                <p className="text-center text-[11px] font-bold tracking-[0.18em] text-ink/60 uppercase">Introducing</p>
                <p className="mt-1 text-center font-serif text-5xl text-ink">Zoe</p>
                <div className="mt-2 flex flex-col items-center gap-3">
                  <SpeechBubble tail="bottom" className="max-w-[260px] text-center" delay={0.3}>
                    Hi! Tell me what&apos;s on your heart, and I&apos;ll guide you through it with Scripture.
                  </SpeechBubble>
                  <Zoe mood="happy" size={130} />
                </div>
              </Scene>
              <h1 className="mt-2 text-[26px] leading-tight font-extrabold tracking-tight">
                Pray with Scripture, a little every day.
              </h1>
              <ul className="mt-6 flex flex-col gap-4">
                {[
                  { icon: Sparkles, title: "Choose a theme", body: "Anything on your heart, or let us suggest one." },
                  { icon: BookOpenText, title: "Pray with Scripture", body: "Every passage comes from a verified library. Nothing is made up." },
                  { icon: Timer, title: "Guided prayer time", body: "Timed prompts help you actually pray, not just read." },
                ].map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-[var(--shadow-soft)]">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="text-sm text-text-secondary">{body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <label className="mt-8 block">
                <span className="text-sm font-medium text-text-secondary">What should we call you? (optional)</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={30}
                  autoComplete="given-name"
                  placeholder="First name"
                  className="mt-2 h-14 w-full rounded-full bg-surface px-5 text-base shadow-[var(--shadow-soft)] outline-none placeholder:text-grey focus:ring-2 focus:ring-accent"
                />
              </label>
            </>
          ) : null}

          {current === "duration" ? (
            <>
              <h1 className="text-[26px] leading-tight font-extrabold tracking-tight">How long would you like to pray each day?</h1>
              <p className="mt-2 text-text-secondary">This is time spent praying, not reading. You can change it for any session.</p>
              <fieldset className="mt-8 flex flex-col gap-3">
                <legend className="sr-only">Daily prayer length</legend>
                {DURATIONS.map((d) => (
                  <OptionCard
                    key={d}
                    name="duration"
                    value={String(d)}
                    selected={durationMin === d}
                    onSelect={() => setDuration(d)}
                    title={`${d} minutes`}
                    description={DURATION_COPY[d]}
                  />
                ))}
              </fieldset>
            </>
          ) : null}

          {current === "time" ? (
            <>
              <h1 className="text-[26px] leading-tight font-extrabold tracking-tight">When do you usually pray?</h1>
              <p className="mt-2 text-text-secondary">We&apos;ll have your prayer guide ready by then.</p>
              <label className="mt-8 block">
                <span className="text-sm font-medium text-text-secondary">Prayer time</span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setTime(e.target.value || "07:00")}
                  className="mt-2 h-16 w-full rounded-[20px] bg-surface px-5 text-3xl font-extrabold tabular-nums shadow-[var(--shadow-soft)] outline-none focus:ring-2 focus:ring-accent"
                />
              </label>
              <fieldset className="mt-6">
                <legend className="text-sm font-medium text-text-secondary">Days</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {WEEKDAY_SHORT.map((label, d) => (
                    <Chip variant="day" key={label} selected={reminderDays.includes(d)} onClick={() => toggleDay(d)}>
                      {label}
                    </Chip>
                  ))}
                </div>
              </fieldset>
              <Callout className="mt-8">
                <span className="font-semibold">No permission prompt yet.</span>{" "}
                We&apos;ll ask about reminders after your first prayer, once you&apos;ve seen what they lead to.
              </Callout>
            </>
          ) : null}

          {current === "translation" ? (
            <>
              <h1 className="text-[26px] leading-tight font-extrabold tracking-tight">Which Bible translation do you read?</h1>
              <p className="mt-2 text-text-secondary">
                Verse text is shown in the KJV, which is in the public domain. For other translations we show the reference so you can read along in your own Bible.
              </p>
              <fieldset className="mt-6 flex flex-col gap-3 pb-4">
                <legend className="sr-only">Bible translation</legend>
                {TRANSLATIONS.map((t) => (
                  <OptionCard
                    key={t}
                    name="translation"
                    value={t}
                    selected={translation === t}
                    onSelect={() => setTranslation(t)}
                    title={t}
                    description={TRANSLATION_COPY[t]}
                  />
                ))}
              </fieldset>
            </>
          ) : null}
        </motion.section>
      </AnimatePresence>

      <BottomActions>
        <Button
          size="lg"
          onClick={isLast ? finish : () => go(1)}
          disabled={current === "time" && reminderDays.length === 0}
        >
          {isLast ? "Start praying" : step === 0 ? "Get started" : "Continue"}
        </Button>
      </BottomActions>
    </main>
  );
}
