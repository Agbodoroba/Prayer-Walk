"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Lightbulb, Sparkles } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { useOnboardingGuard } from "@/lib/use-onboarding-guard";
import { CATEGORIES } from "@/lib/scripture";
import { randomTheme } from "@/lib/generator";
import { DURATIONS, type TestamentFilter } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Pip } from "@/components/pip";
import { Chip, Segmented } from "@/components/ui/choice";
import { SectionLabel, Skeleton } from "@/components/ui/layout";

const EXAMPLES = ["Supernatural Speed", "Divine Direction", "Peace in my home", "Wisdom for a decision", "Provision for this season"];

export default function CreatePage() {
  const ready = useOnboardingGuard();
  const router = useRouter();
  const defaultDuration = useAppState((s) => s.prefs.durationMin);

  const [theme, setTheme] = useState("");
  const [durationMin, setDuration] = useState<number | null>(null);
  const [showMore, setShowMore] = useState(false);
  const [focus, setFocus] = useState("");
  const [testament, setTestament] = useState<TestamentFilter>("all");
  const [error, setError] = useState<string | null>(null);
  const themeId = useId();
  const errorId = useId();
  const moreId = useId();

  if (!ready) return <Skeleton className="m-5 h-72" />;

  const duration = durationMin ?? defaultDuration;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (theme.trim().length < 2) {
      setError("Enter a theme to pray about, or tap Give me a theme.");
      return;
    }
    actions.setPendingRequest({ theme: theme.trim(), focus: focus.trim() || undefined, durationMin: duration, testament });
    router.push("/generate");
  };

  return (
    <form onSubmit={submit} className="paper-contours flex flex-1 flex-col px-5 pt-10 pb-6" noValidate>
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <h1 className="text-[30px] leading-[1.1] font-extrabold tracking-tight">What&apos;s on your heart today?</h1>
          <p className="mt-2 text-text-secondary">A few words is enough. I&apos;ll find the Scriptures.</p>
        </div>
        <Pip mood={theme ? "happy" : "thinking"} size={72} className="-mb-2 shrink-0" />
      </div>

      {/* Prompt field with inline "Give me a theme" (Canva "Inspire me" pattern) */}
      <div className={cn("mt-6 rounded-[24px] border-2 border-transparent bg-surface p-2 shadow-[var(--shadow-soft)] transition-colors focus-within:border-accent", error && "border-danger focus-within:border-danger")}>
        <label htmlFor={themeId} className="sr-only">
          Prayer theme
        </label>
        <textarea
          id={themeId}
          value={theme}
          onChange={(e) => {
            setTheme(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          enterKeyHint="go"
          rows={2}
          maxLength={80}
          placeholder="e.g. Supernatural Speed"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="w-full resize-none bg-transparent px-3 pt-2 font-serif text-2xl leading-snug text-ink outline-none placeholder:text-grey/70"
        />
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => {
              setTheme(randomTheme(theme));
              setError(null);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accent-bg px-3.5 text-sm font-bold text-accent transition-colors hover:bg-accent hover:text-white"
          >
            <Lightbulb className="size-4" aria-hidden />
            Give me a theme
          </button>
          <span className="pr-2 text-xs text-grey tabular-nums">{theme.length}/80</span>
        </div>
      </div>
      {error ? (
        <p id={errorId} className="mt-2 px-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <section className="mt-6" aria-label="Examples">
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <Chip key={ex} selected={theme === ex} onClick={() => setTheme(ex)}>
              {ex}
            </Chip>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-label="Categories">
        <SectionLabel>Or start from a category</SectionLabel>
        <div className="flex flex-wrap gap-2">
          {Object.values(CATEGORIES).map((c) => (
            <Chip key={c.label} onClick={() => setTheme(c.themes[0])}>
              {c.label}
            </Chip>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <SectionLabel>Prayer time</SectionLabel>
        <Segmented
          label="Prayer length in minutes"
          value={duration}
          onChange={setDuration}
          options={DURATIONS.map((d) => ({ value: d, label: `${d} min` }))}
        />
      </section>

      <section className="mt-4">
        <button
          type="button"
          aria-expanded={showMore}
          aria-controls={moreId}
          onClick={() => setShowMore((v) => !v)}
          className="flex w-full items-center justify-between py-3 text-sm font-bold text-text-secondary"
        >
          More options
          <ChevronDown className={cn("size-4 transition-transform", showMore && "rotate-180")} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {showMore ? (
            <motion.div
              id={moreId}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-5 pb-2">
                <label className="block">
                  <span className="text-sm font-medium text-text-secondary">Focus (optional)</span>
                  <input
                    value={focus}
                    onChange={(e) => setFocus(e.target.value)}
                    maxLength={40}
                    placeholder="e.g. Career, my marriage, exams"
                    className="mt-2 h-12 w-full rounded-full bg-surface px-5 shadow-[var(--shadow-soft)] outline-none placeholder:text-grey focus:ring-2 focus:ring-accent"
                  />
                </label>
                <div>
                  <p className="mb-2 text-sm font-medium text-text-secondary">Scriptures from</p>
                  <Segmented
                    label="Scriptures from"
                    value={testament}
                    onChange={setTestament}
                    options={[
                      { value: "all", label: "Whole Bible" },
                      { value: "OT", label: "Old Testament" },
                      { value: "NT", label: "New Testament" },
                    ]}
                  />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      <div className="mt-auto pt-8">
        <Button type="submit" size="lg">
          <Sparkles className="size-4" aria-hidden />
          Prepare my prayer
        </Button>
        <p className="mt-3 text-center text-xs leading-relaxed text-grey">
          Prayer points are written with AI. Scripture comes only from a verified library.
        </p>
      </div>
    </form>
  );
}
