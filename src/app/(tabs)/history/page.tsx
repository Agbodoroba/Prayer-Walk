"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronRight } from "lucide-react";
import { Pip } from "@/components/pip";
import { useAppState } from "@/lib/store";
import { useOnboardingGuard } from "@/lib/use-onboarding-guard";
import { getRhythm, dayKey } from "@/lib/streak";
import { formatClock, formatShortDate, WEEKDAY_INITIALS } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/button";
import { Segmented } from "@/components/ui/choice";
import { Skeleton } from "@/components/ui/layout";

export default function HistoryPage() {
  const ready = useOnboardingGuard();
  const sessions = useAppState((s) => s.sessions);
  const guides = useAppState((s) => s.guides);
  const [tab, setTab] = useState<"sessions" | "saved">("sessions");

  if (!ready) return <Skeleton className="m-5 h-72" />;

  const rhythm = getRhythm(sessions);
  const saved = guides.filter((g) => g.saved);
  const guideExists = new Set(guides.map((g) => g.id));

  const byDay = sessions.reduce<Map<string, typeof sessions>>((map, s) => {
    const key = dayKey(new Date(s.startedAt));
    map.set(key, [...(map.get(key) ?? []), s]);
    return map;
  }, new Map());

  return (
    <div className="paper-contours flex flex-col gap-6 px-5 pt-10 pb-8">
      <h1 className="text-[30px] font-extrabold tracking-tight">Your prayer path</h1>

      {/* Rolling-window consistency first; streak is secondary (Vocabulary / Apple Journal pattern) */}
      <dl className="grid grid-cols-3 gap-2">
        {[
          { label: "Last 7 days", value: `${rhythm.daysThisWeek}/7` },
          { label: "Day streak", value: rhythm.streak },
          { label: "Minutes", value: rhythm.totalMinutes },
        ].map((s, i) => (
          <div key={s.label} className={cn("rounded-[22px] px-3 py-4 text-center", ["bg-[#fff1c2]", "bg-pink-bg", "bg-accent-bg"][i])}>
            <dd className="text-[26px] font-extrabold text-ink tabular-nums">{s.value}</dd>
            <dt className="mt-0.5 text-xs font-semibold text-ink/70">{s.label}</dt>
          </div>
        ))}
      </dl>

      <section aria-labelledby="month-title" className="rounded-[24px] bg-surface p-5 shadow-[var(--shadow-soft)]">
        <h2 id="month-title" className="mb-4 text-[17px] font-extrabold">
          Last 4 weeks
        </h2>
        <div className="grid grid-cols-7 gap-2" role="grid" aria-label="Prayer days in the last 4 weeks">
          {rhythm.last28.slice(0, 7).map((d) => (
            <span key={`h-${d.key}`} className="text-center text-xs font-medium text-grey" aria-hidden>
              {WEEKDAY_INITIALS[d.date.getDay()]}
            </span>
          ))}
          {rhythm.last28.map((d) => (
            <span
              key={d.key}
              role="gridcell"
              aria-label={`${formatShortDate(d.date)}: ${d.prayed ? "prayed" : "no session"}`}
              className={cn(
                "grid aspect-square place-items-center rounded-lg text-xs tabular-nums",
                d.prayed ? "bg-lime font-bold text-white" : "bg-layer-1 text-grey",
                d.isToday && !d.prayed && "border-2 border-dashed border-ink/40 bg-transparent",
              )}
            >
              {d.date.getDate()}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm text-text-secondary">
          Missed days don&apos;t erase anything. Every prayer counts.
        </p>
      </section>

      <Segmented
        label="Show"
        value={tab}
        onChange={setTab}
        options={[
          { value: "sessions", label: "Sessions" },
          { value: "saved", label: `Saved (${saved.length})` },
        ]}
      />

      {tab === "sessions" ? (
        sessions.length === 0 ? (
          <EmptyState title="Your prayer history will appear here" body="Each session you complete is recorded, even if you end early." />
        ) : (
          <div className="flex flex-col gap-6">
            {[...byDay.entries()].map(([key, list]) => (
              <section key={key} aria-label={formatShortDate(new Date(list[0].startedAt))}>
                <h2 className="mb-2 text-xs font-semibold tracking-[0.08em] text-grey uppercase">
                  {formatShortDate(new Date(list[0].startedAt))}
                </h2>
                <ul className="flex flex-col gap-2">
                  {list.map((s) => {
                    const content = (
                      <>
                        <span className="flex-1">
                          <span className="block font-serif text-lg leading-snug">{s.theme}</span>
                          <span className="text-sm text-text-secondary">
                            {new Date(s.startedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} ·{" "}
                            <span className="tabular-nums">{formatClock(s.seconds)}</span>
                            {s.endedEarly ? " · ended early" : ""}
                          </span>
                        </span>
                        {guideExists.has(s.guideId) ? <ChevronRight className="size-4 text-grey" aria-hidden /> : null}
                      </>
                    );
                    return (
                      <li key={s.id}>
                        {guideExists.has(s.guideId) ? (
                          <Link href={`/guide/${s.guideId}`} className="flex items-center gap-3 rounded-[20px] bg-surface px-4 py-3 shadow-[var(--shadow-soft)] hover:bg-layer-1">
                            {content}
                          </Link>
                        ) : (
                          <div className="flex items-center gap-3 rounded-[20px] bg-surface px-4 py-3 shadow-[var(--shadow-soft)]">{content}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )
      ) : saved.length === 0 ? (
        <EmptyState title="No saved prayers yet" body="Tap the bookmark on any prayer guide to keep it here and pray it again." />
      ) : (
        <ul className="flex flex-col gap-2">
          {saved.map((g) => (
            <li key={g.id}>
              <Link href={`/guide/${g.id}`} className="flex items-center gap-3 rounded-[20px] bg-scripture px-4 py-3 hover:bg-pink/25">
                <Bookmark className="size-4 fill-pink text-pink" aria-hidden />
                <span className="flex-1">
                  <span className="block font-serif text-lg leading-snug">{g.theme}</span>
                  <span className="text-sm text-text-secondary">
                    {g.durationMin} min · {g.steps.filter((s) => s.kind === "scripture").length} Scriptures
                  </span>
                </span>
                <ChevronRight className="size-4 text-grey" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center rounded-[24px] bg-surface px-6 py-8 text-center shadow-[var(--shadow-soft)]">
      <Pip mood="thinking" size={84} />
      <p className="mt-3 font-extrabold">{title}</p>
      <p className="mt-1 text-sm text-text-secondary">{body}</p>
      <ButtonLink href="/create" className="mt-5">
        Create a prayer
      </ButtonLink>
    </div>
  );
}
