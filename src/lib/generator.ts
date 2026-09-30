import { CATEGORIES, VERSES, verifyReference } from "./scripture";
import type {
  CategoryId,
  GuideNote,
  GuideRequest,
  PrayerGuide,
  Step,
  Translation,
  Verse,
} from "./types";

/**
 * Mock of the AI prayer-guide service. The contract is what matters: the
 * real backend should return the same `PrayerGuide` shape, and the client
 * still resolves every reference through `verifyReference`.
 */

export const GENERATION_STAGES = [
  "Understanding your theme",
  "Choosing Scriptures",
  "Verifying references",
  "Writing prayer points",
  "Pacing your prayer time",
] as const;

export class GenerationError extends Error {
  constructor(
    message: string,
    readonly reason: "offline" | "service",
  ) {
    super(message);
  }
}

const BROAD_THEMES = new Set(["prayer", "pray", "god", "life", "everything", "general", "anything", "jesus", "faith"]);
const FALLBACK: CategoryId[] = ["growth", "direction"];

function hash(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function matchCategories(theme: string): CategoryId[] {
  const t = theme.toLowerCase();
  return (Object.keys(CATEGORIES) as CategoryId[])
    .map((id) => ({
      id,
      score: CATEGORIES[id].keywords.filter((k) => t.includes(k)).length,
    }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((c) => c.id);
}

export function randomTheme(exclude?: string) {
  const all = Object.values(CATEGORIES).flatMap((c) => c.themes);
  const pool = all.filter((t) => t !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

/** A stable theme suggestion for a given day, so Home doesn't reshuffle on every visit. */
export function themeOfTheDay(date = new Date()) {
  const all = Object.values(CATEGORIES).flatMap((c) => c.themes);
  const day = Math.floor(date.getTime() / 86_400_000);
  return all[day % all.length];
}

function pointsFor(durationMin: number) {
  if (durationMin <= 10) return 3;
  if (durationMin <= 15) return 4;
  if (durationMin <= 30) return 5;
  return 6;
}

const round15 = (s: number) => Math.max(30, Math.round(s / 15) * 15);

function buildNotes(theme: string, matched: CategoryId[]): GuideNote[] {
  const t = theme.trim().toLowerCase();
  if (BROAD_THEMES.has(t) || t.length < 4) {
    return [
      {
        kind: "broad",
        message: `"${theme}" is a broad theme, so we've built a general guide. Try something specific, like "Wisdom for a decision", for a more focused prayer.`,
      },
    ];
  }
  if (matched.length === 0) {
    return [
      {
        kind: "weak-match",
        message: `We couldn't find passages that speak directly to "${theme}". This guide draws on Scriptures about ${CATEGORIES[FALLBACK[0]].label.toLowerCase()} and ${CATEGORIES[FALLBACK[1]].label.toLowerCase()} instead. We don't stretch a verse to fit a theme.`,
      },
    ];
  }
  return [];
}

export function composeGuide(
  request: GuideRequest,
  translation: Translation,
  variant = 0,
  base?: PrayerGuide,
): PrayerGuide {
  const theme = request.theme.trim();
  const matched = matchCategories(`${theme} ${request.focus ?? ""}`);
  const categories = matched.length ? matched.slice(0, 2) : FALLBACK;
  const rand = seededRandom(hash(`${theme}|${new Date().toDateString()}|${variant}`));

  const byTestament = (v: Verse) =>
    request.testament === "all" || v.testament === request.testament;

  // Rank by relevance: verses whose main subject is the primary category, then verses that only
  // touch it, then the secondary category. This keeps weakly related passages out of short guides.
  const primary = [
    ...shuffle(VERSES.filter((v) => v.categories[0] === categories[0] && byTestament(v)), rand),
    ...shuffle(VERSES.filter((v) => v.categories.indexOf(categories[0]) > 0 && byTestament(v)), rand),
  ];
  const secondary = shuffle(
    VERSES.filter((v) => categories.slice(1).some((c) => v.categories.includes(c)) && byTestament(v)),
    rand,
  );

  // "Go deeper" keeps the verses already prayed and extends with new ones.
  const kept = (base?.steps ?? [])
    .filter((s) => s.kind === "scripture")
    .map((s) => verifyReference(s.ref))
    .filter((v): v is Verse => Boolean(v));

  const seen = new Set<string>();
  const verses = [...kept, ...primary, ...secondary]
    .filter((v) => (seen.has(v.ref) ? false : (seen.add(v.ref), true)))
    // The verification pass: nothing reaches the guide unless it exists in the library.
    .filter((v) => verifyReference(v.ref))
    .slice(0, pointsFor(request.durationMin));

  const total = request.durationMin * 60;
  const bookend = round15(total * 0.12);
  const perPoint = round15((total - bookend * 2) / Math.max(verses.length, 1));
  const focusLine = request.focus ? ` Bring your ${request.focus.toLowerCase()} into this.` : "";
  const categoryLabel = CATEGORIES[categories[0]].label.toLowerCase();

  const steps: Step[] = [
    {
      id: "opening",
      kind: "opening",
      seconds: bookend,
      pray: `Father, thank You for this time with You. Before I ask for anything, I thank You for who You are: faithful, near and good. I come to You today about ${theme.toLowerCase()}, and I trust that You hear me.`,
      prompt: "Thank God for specific things from the last 24 hours. Take your time.",
    },
    ...verses.map<Step>((v, i) => ({
      id: `point-${i}`,
      kind: "scripture",
      ref: v.ref,
      seconds: perPoint,
      meditate: v.meditate,
      pray: v.pray,
      prompt: `${v.prompt}${focusLine}`,
    })),
    {
      id: "closing",
      kind: "closing",
      seconds: bookend,
      declaration: `Lord, I have prayed Your word over ${theme.toLowerCase()}. I receive Your answer in Your time and in Your way. I will walk today in ${categoryLabel === "thanksgiving" ? "gratitude" : "faith"}, not fear. In Jesus' name, amen.`,
      prompt: "Sit in silence for a moment. Listen before you leave.",
    },
  ];

  return {
    id: crypto.randomUUID(),
    theme,
    focus: request.focus?.trim() || undefined,
    category: categories[0],
    durationMin: request.durationMin,
    translation,
    testament: request.testament,
    createdAt: new Date().toISOString(),
    saved: false,
    notes: buildNotes(theme, matched),
    steps,
  };
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

/**
 * Simulated network call with staged progress. Type `#fail` anywhere in a
 * theme to exercise the failure flow; going offline triggers it too.
 */
export async function generateGuide(
  request: GuideRequest,
  translation: Translation,
  options: {
    onStage?: (index: number) => void;
    signal?: AbortSignal;
    variant?: number;
    base?: PrayerGuide;
  } = {},
): Promise<PrayerGuide> {
  const { onStage, signal, variant, base } = options;
  for (let i = 0; i < GENERATION_STAGES.length; i++) {
    onStage?.(i);
    await wait(550 + Math.random() * 450, signal);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      throw new GenerationError("You're offline.", "offline");
    }
    if (i === 2 && request.theme.includes("#fail")) {
      throw new GenerationError("The prayer service didn't respond.", "service");
    }
  }
  onStage?.(GENERATION_STAGES.length);
  return composeGuide({ ...request, theme: request.theme.replace("#fail", "").trim() }, translation, variant, base);
}
