"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";
import { actions, useAppState } from "@/lib/store";
import { useOnboardingGuard } from "@/lib/use-onboarding-guard";
import { getPermission, requestPermission, type PermissionState } from "@/lib/notifications";
import { DURATIONS, TRANSLATIONS, TRANSLATION_NAMES } from "@/lib/types";
import { WEEKDAY_SHORT } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Chip, Segmented } from "@/components/ui/choice";
import { Callout, SectionLabel, Skeleton } from "@/components/ui/layout";
import { Sheet } from "@/components/ui/sheet";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-lime" : "bg-layer-2")}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}

export default function SettingsPage() {
  const ready = useOnboardingGuard();
  const router = useRouter();
  const prefs = useAppState((s) => s.prefs);
  const [permission, setPermission] = useState<PermissionState>(getPermission);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pickTranslation, setPickTranslation] = useState(false);
  const nameId = useId();
  const timeId = useId();

  if (!ready) return <Skeleton className="m-5 h-72" />;

  const setReminder = async (enabled: boolean) => {
    if (!enabled) {
      actions.updatePrefs({ reminderEnabled: false });
      return;
    }
    const result = await requestPermission();
    setPermission(result);
    actions.updatePrefs({ reminderEnabled: result === "granted", reminderPrompted: true });
  };


  const toggleDay = (d: number) => {
    const days = prefs.reminderDays.includes(d)
      ? prefs.reminderDays.filter((x) => x !== d)
      : [...prefs.reminderDays, d].sort();
    if (days.length) actions.updatePrefs({ reminderDays: days });
  };

  return (
    <div className="flex flex-col gap-8 px-5 pt-10 pb-8">
      <h1 className="text-[30px] font-extrabold tracking-tight">Settings</h1>

      <section>
        <SectionLabel>Daily reminder</SectionLabel>
        <div className="rounded-[24px] bg-surface shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="font-bold">Remind me to pray</p>
              <p className="text-sm text-text-secondary">A gentle nudge with your prayer ready.</p>
            </div>
            <Toggle checked={prefs.reminderEnabled} onChange={setReminder} label="Daily reminder" />
          </div>
          <div className="flex items-center justify-between border-t border-stroke px-4 py-3">
            <label htmlFor={timeId} className="font-medium">
              Time
            </label>
            <input
              id={timeId}
              type="time"
              value={prefs.reminderTime}
              onChange={(e) => e.target.value && actions.updatePrefs({ reminderTime: e.target.value })}
              // Whole value opens the picker, not just the (hidden) native indicator.
              onClick={(e) => e.currentTarget.showPicker?.()}
              // Plain blue text reads as tappable, like the app's text links (4.62:1 on white).
              className="time-pill cursor-pointer rounded-md bg-transparent px-1 text-[17px] font-semibold text-accent tabular-nums outline-none hover:underline focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>
          <fieldset className="border-t border-stroke px-4 py-3">
            <legend className="sr-only">Reminder days</legend>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAY_SHORT.map((label, d) => (
                <Chip
                  variant="day"
                  key={label}
                  selected={prefs.reminderDays.includes(d)}
                  onClick={() => toggleDay(d)}
                  className="h-8 px-3 text-[13px]"
                >
                  {label}
                </Chip>
              ))}
            </div>
          </fieldset>
        </div>
        {permission === "denied" ? (
          <Callout tone="warning" className="mt-3">
            Notifications are blocked for this site, so reminders can&apos;t arrive. Allow notifications in your browser&apos;s site settings, then turn the reminder on again.
          </Callout>
        ) : permission === "unsupported" ? (
          <Callout className="mt-3">This browser doesn&apos;t support notifications. Add Selah to your home screen for reminders.</Callout>
        ) : null}
      </section>

      <section>
        <SectionLabel>Prayer</SectionLabel>
        <div className="flex flex-col gap-5">
          <div>
            <p className="mb-2 text-sm font-medium text-text-secondary">Default length</p>
            <Segmented
              label="Default prayer length"
              value={prefs.durationMin}
              onChange={(v) => actions.updatePrefs({ durationMin: v })}
              options={DURATIONS.map((d) => ({ value: d, label: `${d} min` }))}
            />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-text-secondary">Scriptures from</p>
            <Segmented
              label="Scriptures from"
              value={prefs.testament}
              onChange={(v) => actions.updatePrefs({ testament: v })}
              options={[
                { value: "all", label: "Whole Bible" },
                { value: "OT", label: "Old Testament" },
                { value: "NT", label: "New Testament" },
              ]}
            />
          </div>
          {/* Settings row that opens a picker (Tripadvisor / Grab pattern): label, current value, chevron. */}
          <button
            type="button"
            onClick={() => setPickTranslation(true)}
            aria-haspopup="dialog"
            className="flex w-full items-center gap-3 rounded-[20px] bg-surface px-4 py-3.5 text-left shadow-[var(--shadow-soft)] transition-colors hover:bg-layer-1"
          >
            <span className="flex-1">
              <span className="block font-medium">Bible translation</span>
              <span className="block text-sm text-text-secondary">{TRANSLATION_NAMES[prefs.translation]}</span>
            </span>
            <span className="font-semibold text-accent">{prefs.translation}</span>
            <ChevronRight className="size-5 text-grey" aria-hidden />
          </button>
          <label htmlFor={nameId} className="block">
            <span className="text-sm font-medium text-text-secondary">Your name</span>
            <input
              id={nameId}
              value={prefs.name}
              onChange={(e) => actions.updatePrefs({ name: e.target.value.slice(0, 30) })}
              placeholder="Optional"
              className="mt-2 h-12 w-full rounded-full bg-surface px-5 shadow-[var(--shadow-soft)] outline-none placeholder:text-grey focus:ring-2 focus:ring-accent"
            />
          </label>
        </div>
      </section>

      <section>
        <SectionLabel>About</SectionLabel>
        <p className="text-sm leading-relaxed text-text-secondary">
          Prayer points are written with AI to help you pray. They aren&apos;t authoritative teaching. Every Scripture reference comes from a verified library, and we never show a verse we can&apos;t verify.
        </p>
      </section>

      <Button variant="quiet" className="self-start text-danger hover:bg-danger/5" onClick={() => setConfirmReset(true)}>
        Reset all data
      </Button>

      {/* Selection list with a check on the current choice (Claude / Garmin language lists). */}
      <Sheet
        open={pickTranslation}
        onClose={() => setPickTranslation(false)}
        title="Bible translation"
        description="Verse text is shown in the KJV (public domain). Other translations show the reference to read in your own Bible."
      >
        <ul role="radiogroup" aria-label="Bible translation" className="overflow-hidden rounded-[20px] bg-surface">
          {TRANSLATIONS.map((t) => {
            const on = prefs.translation === t;
            return (
              <li key={t} className="border-b border-stroke last:border-b-0">
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    actions.updatePrefs({ translation: t });
                    setPickTranslation(false);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-layer-1"
                >
                  <span className="flex-1">
                    <span className={cn("block", on ? "font-bold text-accent" : "font-medium")}>{t}</span>
                    <span className="block text-sm text-text-secondary">{TRANSLATION_NAMES[t]}</span>
                  </span>
                  {on ? <Check className="size-5 text-accent" strokeWidth={2.5} aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </Sheet>

      <Sheet
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all data?"
        description="This removes your prayer history, saved prayers and preferences from this device. It can't be undone."
      >
        <div className="flex flex-col gap-2">
          <Button size="lg" variant="ink" onClick={() => setConfirmReset(false)}>
            Keep my prayers
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="text-danger"
            onClick={() => {
              actions.reset();
              router.replace("/onboarding");
            }}
          >
            Reset everything
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
