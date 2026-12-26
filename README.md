# Koinonia: Scripture-grounded prayer (frontend)

> Tell me what you want to pray about. I'll structure 10 minutes of Scripture-grounded prayer for you.

This is a mobile-first frontend for the whole loop: **Theme → Generate → Pray → Complete → Reminder**. It runs without a backend. The AI service is mocked behind the same contract a real API would use, and all state is kept in `localStorage`.

```bash
npm install
npm run dev   # http://localhost:3000. Use a phone-width viewport.
```

## Screens

| Route | PRD section | Notes |
|---|---|---|
| `/onboarding` | §4.1 | Duration, prayer time and days, translation. **No notification prompt here.** |
| `/` | §4.2, alt flow B | "Today's prayer" hero card, "Give me a theme", 7-day rhythm, saved prayers. Gentle "Ready when you are" copy after a missed day. |
| `/create` | alt flows A and D | Theme input with example and category chips, duration, optional focus and testament filter. |
| `/generate` | §4.3, failure flows | Named stages ("Verifying references"…), a slow-state notice, **Retry / Use saved guide** on failure. |
| `/guide/[id]` | alt flow C | Outline preview, save, **Go deeper** (doubles the length and keeps the verses already prayed). |
| `/pray/[id]` | §4.4 | 3-2-1 intro, one step per screen, segmented progress, per-prompt timer with a chime, pause, +1 min, end early (saved if at least 30s). Keeps the screen awake. |
| `/complete/[id]` | §4.5 | Duration, summary rows, week dots, save or pray again. **Reminder permission is requested here**, after the first prayer. |
| `/history` | streaks | "X of the last 7 days" comes first, then streak, then a 4-week grid. Sessions and saved guides. |
| `/settings` | | Reminder time and days, handling for blocked notifications, defaults, reset. |

## Key decisions

- **Scripture can't be hallucinated.** The generator may only cite passages from `src/lib/scripture.ts`, a curated library. Every reference is resolved through `verifyReference()` when rendered, and an unverified reference shows *"We're checking this reference before showing it"* instead of text.
- **The content types look different.** Scripture uses a serif font on a tinted block with a reference and a verified badge. Meditate is an italic question. Pray is plain text. The prompt is a dashed, timed card. "Why this verse" is a disclosure.
- **Weak or broad themes are flagged, not stretched.** A theme like "prayer" or "blockchain" gets a visible note explaining which Scriptures were used instead.
- **Translations:** KJV text is shown because it's public domain. NIV, ESV, NKJV and NLT show the reference only until licensing is in place.
- **Consistency without shame:** there are no broken-streak screens, and early exits count.

## Swapping in a real backend

Replace `generateGuide()` in `src/lib/generator.ts` with an API call that returns a `PrayerGuide` (`src/lib/types.ts`). Keep the `verifyReference` pass on the client. Scripture steps store a `ref` only, never free text.

Reminders are a stand-in: `ReminderWatcher` fires a web notification at the chosen time only while the app is open. A native or PWA build should hand the schedule to the OS.

## Test hooks

- Put `#fail` anywhere in a theme to trigger the generation failure screen. Going offline triggers it too.
- Use a theme like `prayer` to see the broad-theme note, or `blockchain` to see the weak-match note.

## Visual language

The UI follows a Tolan-inspired language extracted from Mobbin. See [docs/tolan-design-language.md](docs/tolan-design-language.md) for the full brief. In short:

- Cream paper backgrounds, navy ink text, sky-blue pill CTAs and pastel cards.
- A sky-and-hills scene with a cloud edge for hero moments. A night variant is used before prayer.
- **Zoe**, an original cloud-lamb guide (`src/components/zoe.tsx`), speaks in bubbles at key moments and has five moods: happy, calm, cheer, thinking and concerned.
- Serif type for Scripture and reflection, and bold Figtree for the UI.

## Stack

Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Framer Motion, Zod (validates persisted state), lucide-react.

```
src/
  app/(tabs)/            Today, Create, History, Settings (bottom nav)
  app/onboarding|generate|guide|pray|complete
  components/ui/         Button, Chip/OptionCard/Segmented, Sheet, progress (segments, ring, week dots)
  components/            Zoe, Scene, SpeechBubble, Confetti, VerseBlock, BottomNav, ReminderWatcher
  lib/                   types, scripture library, generator (mock AI), store, streak, chime
```
