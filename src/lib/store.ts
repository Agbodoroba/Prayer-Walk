"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { TRANSLATIONS } from "./types";
import type {
  GuideRequest,
  Preferences,
  PrayerGuide,
  PrayerSession,
} from "./types";

const STORAGE_KEY = "selah.v1";

const stepSchema = z.discriminatedUnion("kind", [
  z.object({ id: z.string(), kind: z.literal("opening"), seconds: z.number(), pray: z.string(), prompt: z.string() }),
  z.object({ id: z.string(), kind: z.literal("scripture"), seconds: z.number(), ref: z.string(), meditate: z.string(), pray: z.string(), prompt: z.string() }),
  z.object({ id: z.string(), kind: z.literal("closing"), seconds: z.number(), declaration: z.string(), prompt: z.string() }),
]);

const guideSchema = z.object({
  id: z.string(),
  theme: z.string(),
  category: z.string(),
  durationMin: z.number(),
  translation: z.enum(TRANSLATIONS),
  testament: z.enum(["all", "OT", "NT"]),
  createdAt: z.string(),
  saved: z.boolean(),
  notes: z.array(z.object({ kind: z.enum(["broad", "weak-match"]), message: z.string() })),
  steps: z.array(stepSchema),
});

const sessionSchema = z.object({
  id: z.string(),
  guideId: z.string(),
  theme: z.string(),
  startedAt: z.string(),
  endedAt: z.string(),
  seconds: z.number(),
  stepsCompleted: z.number(),
  totalSteps: z.number(),
  endedEarly: z.boolean(),
});

const persistedSchema = z.object({
  prefs: z.object({
    onboarded: z.boolean(),
    name: z.string(),
    durationMin: z.number(),
    translation: z.enum(TRANSLATIONS),
    // Default keeps data saved before this preference existed valid.
    testament: z.enum(["all", "OT", "NT"]).default("all"),
    reminderTime: z.string(),
    reminderDays: z.array(z.number()),
    reminderEnabled: z.boolean(),
    reminderPrompted: z.boolean(),
  }),
  guides: z.array(guideSchema),
  sessions: z.array(sessionSchema),
  todayGuideId: z.string().nullable(),
  pendingRequest: z
    .object({
      theme: z.string(),
          durationMin: z.number(),
      testament: z.enum(["all", "OT", "NT"]),
      deeperOf: z.string().optional(),
    })
    .nullable(),
  lastReminderDay: z.string().nullable(),
});

export interface AppState {
  hydrated: boolean;
  prefs: Preferences;
  guides: PrayerGuide[];
  sessions: PrayerSession[];
  /** The guide shown in the "Today's Prayer" card. */
  todayGuideId: string | null;
  /** Handoff from the create screen to the generation screen. */
  pendingRequest: GuideRequest | null;
  lastReminderDay: string | null;
}

const initialState: AppState = {
  hydrated: false,
  prefs: {
    onboarded: false,
    name: "",
    durationMin: 10,
    translation: "KJV",
    testament: "all",
    reminderTime: "07:00",
    reminderDays: [0, 1, 2, 3, 4, 5, 6],
    reminderEnabled: false,
    reminderPrompted: false,
  },
  guides: [],
  sessions: [],
  todayGuideId: null,
  pendingRequest: null,
  lastReminderDay: null,
};

let state: AppState = initialState;
const listeners = new Set<() => void>();

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...initialState, hydrated: true };
    const parsed = persistedSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return { ...initialState, hydrated: true };
    return { ...(parsed.data as Omit<AppState, "hydrated">), hydrated: true };
  } catch {
    return { ...initialState, hydrated: true };
  }
}

function persist() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { hydrated, ...rest } = state;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {
    // Storage full or blocked (private mode). The session keeps working in memory.
  }
}

function ensureHydrated() {
  if (!state.hydrated && typeof window !== "undefined") state = load();
}

function setState(updater: (s: AppState) => AppState) {
  ensureHydrated();
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  ensureHydrated();
  return state;
}

const getServerSnapshot = () => initialState;

export function useAppState<T>(selector: (s: AppState) => T): T {
  return selector(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot));
}

export const actions = {
  updatePrefs(patch: Partial<Preferences>) {
    setState((s) => ({ ...s, prefs: { ...s.prefs, ...patch } }));
  },
  setPendingRequest(request: GuideRequest | null) {
    setState((s) => ({ ...s, pendingRequest: request }));
  },
  addGuide(guide: PrayerGuide) {
    setState((s) => ({
      ...s,
      guides: [guide, ...s.guides].slice(0, 60),
      todayGuideId: guide.id,
    }));
  },
  setTodayGuide(id: string) {
    setState((s) => ({ ...s, todayGuideId: id }));
  },
  toggleSaved(id: string) {
    setState((s) => ({
      ...s,
      guides: s.guides.map((g) => (g.id === id ? { ...g, saved: !g.saved } : g)),
    }));
  },
  recordSession(session: PrayerSession) {
    setState((s) => ({ ...s, sessions: [session, ...s.sessions] }));
  },
  markReminderSent(day: string) {
    setState((s) => ({ ...s, lastReminderDay: day }));
  },
  reset() {
    setState(() => ({ ...initialState, hydrated: true }));
  },
};
