export type CategoryId =
  | "strength"
  | "direction"
  | "thanksgiving"
  | "family"
  | "work"
  | "provision"
  | "protection"
  | "healing"
  | "peace"
  | "growth"
  | "purpose"
  | "relationships"
  | "evangelism";

export type Testament = "OT" | "NT";
export type TestamentFilter = "all" | Testament;

export const TRANSLATIONS = ["KJV", "NKJV", "NIV", "ESV", "NLT"] as const;
export type Translation = (typeof TRANSLATIONS)[number];

export const TRANSLATION_NAMES: Record<Translation, string> = {
  KJV: "King James Version",
  NKJV: "New King James Version",
  NIV: "New International Version",
  ESV: "English Standard Version",
  NLT: "New Living Translation",
};

/** Durations offered in onboarding and on the create screen. "Go deeper" may double these. */
export const DURATIONS = [10, 15, 30, 60] as const;

export interface Verse {
  ref: string;
  testament: Testament;
  /** KJV text (public domain). */
  text: string;
  /** Why this passage fits — shown behind the "Why this verse" disclosure. */
  why: string;
  meditate: string;
  pray: string;
  prompt: string;
  categories: CategoryId[];
}

interface StepBase {
  id: string;
  seconds: number;
}

export interface OpeningStep extends StepBase {
  kind: "opening";
  pray: string;
  prompt: string;
}

export interface ScriptureStep extends StepBase {
  kind: "scripture";
  /** Resolved against the verified library at render time — never stores free text. */
  ref: string;
  meditate: string;
  pray: string;
  prompt: string;
}

export interface ClosingStep extends StepBase {
  kind: "closing";
  declaration: string;
  prompt: string;
}

export type Step = OpeningStep | ScriptureStep | ClosingStep;

export type GuideNoteKind = "broad" | "weak-match";

export interface GuideNote {
  kind: GuideNoteKind;
  message: string;
}

export interface PrayerGuide {
  id: string;
  theme: string;
  category: CategoryId;
  durationMin: number;
  translation: Translation;
  testament: TestamentFilter;
  createdAt: string;
  saved: boolean;
  notes: GuideNote[];
  steps: Step[];
}

export interface PrayerSession {
  id: string;
  guideId: string;
  theme: string;
  startedAt: string;
  endedAt: string;
  seconds: number;
  stepsCompleted: number;
  totalSteps: number;
  endedEarly: boolean;
}

export interface GuideRequest {
  theme: string;
  durationMin: number;
  testament: TestamentFilter;
  /** Set when "Go deeper" expands an existing guide. */
  deeperOf?: string;
}

export interface Preferences {
  onboarded: boolean;
  name: string;
  durationMin: number;
  translation: Translation;
  /** Which part of the Bible prayer guides draw Scripture from. */
  testament: TestamentFilter;
  reminderTime: string; // "HH:MM"
  reminderDays: number[]; // 0 = Sunday
  reminderEnabled: boolean;
  reminderPrompted: boolean;
}
