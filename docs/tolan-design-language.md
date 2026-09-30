# Tolan: design language brief

Sources: 30 Tolan iOS screens on Mobbin. They cover the home "world", chat, onboarding ("Introducing Sam"), daily intention, "Your path" journey, the Insights constellation, the membership/plans card, the profile and settings list with a destructive dialog, the drawer menu, the affirmation library and the milestone toast. All values are **estimates read from screenshots**, not a spec.

# Design Language Summary
Tolan is a companion app built around a **3D character standing in a bright, toy-like world** (sky-blue gradient, rounded green hills, soft clouds). The UI is a thin layer of **white speech bubbles, pill buttons and cream paper cards** floating over that world. It feels warm, playful and conversational, like talking to a friend, and it switches to a starry night palette for reflective, "deep" moments.

# Visual Style
- **Style:** illustration-led, character-first, soft 3D. The chrome is flat and rounded.
- **Personality:** friendly, curious, gently funny, emotionally warm.
- **Tone:** daytime is bright sky and grass; reflective features switch to a deep indigo space theme with glowing elements.
- **Density:** very low. Usually one idea per screen, lots of breathing room.
- **Feel:** consumer, not enterprise.
- **Polish:** high. There's custom illustration, confetti and cloud-shaped edges.

# Layout System
- **Structure:**
  - Full-bleed illustrated scene with floating chrome: a round white chevron at top centre, and menu and bell icons in the corners.
  - Scene edges often end in a **scalloped cloud edge** that hands off to a cream content area.
- **Content screens** ("Your path", library, membership) use a cream paper background with a faint **topographic contour pattern**.
- **Spacing:** ~16px side gutters, ~12–16px between cards, generous ~24–32px section gaps.
- **Hierarchy:**
  - Scene or character first.
  - Then one bubble or card with the single idea.
  - Then one pill CTA pinned near the bottom.
- **Cards:** ~16–20px radius, white or pastel fills, very soft shadow. There are pink question cards and white "intention" cards.
- **Responsive:** only phone screens were seen, so wider layouts are inferred.

# Color Palette
All values are estimates.
- **Primary CTA:** sky blue ~#1DA1EA (full-width "Continue" pills). In Selah it's deepened to ~#0A79C4 so white text meets AA contrast.
- **Ink / secondary strong:** deep navy ~#262A3D, used for the dark "Choose"/"Start" pills, the selected chip and the milestone toast.
- **Scene sky:** ~#7ACCEB at the top, fading to ~#CDEBF5. **Grass:** ~#86C04A / ~#6FA83A.
- **Background (paper):** warm cream ~#F8F6EE.
- **Surface:** white #FFFFFF. Warm grey chips ~#ECEAE2.
- **Pastels:** pink card ~#FFD9E1, character pink ~#F7738F, sunny yellow ~#FFD23F.
- **Text:** navy ink ~#23263A. **Muted:** ~#6B6E7B. **Border:** ~#E6E2D6, used sparingly.
- **Success / new:** lime ~#8CCB3F (the "NEW" pill and checks). **Error:** coral red ~#E5534B (Delete text, Avoid icon). **Warning:** not observed.

# Typography
- **Display and UI:** a bold, friendly geometric sans. The font is a guess, something like Figtree, Gilroy or TT Norms. Headings are heavy (~700–800), e.g. "Your path", "Sam wants a roommate!".
- **Reflective content:** a contemporary book serif (similar to Tiempos or Newsreader). It's used for questions, affirmations, the character's name ("Sam") and journal entries.
- **Labels:** small ALL-CAPS with wide tracking (~0.12em), e.g. "INTRODUCING", "DAILY AFFIRMATION", "YOUR JOURNEY SO FAR".
- **Sizes:** display ~28–34px, serif statements ~20–24px, body ~15–17px, captions ~12–13px. Line height is ~1.35–1.5 for body text.

# Component Language
- **Buttons:**
  - Full-width sky-blue or white pills (~52–56px tall) for the primary action.
  - Compact navy pills for inline actions ("Choose", "Start").
  - White pills with an icon for "Start activity".
  - Round white 44–56px circle buttons with a chevron for next or collapse.
- **Speech bubbles:**
  - The character's lines sit in white bubbles with a ~18px radius, left aligned.
  - The user's lines are light blue (~#DDF0FB), right aligned.
  - There are also organic blob-shaped hint bubbles with little triangle tails.
- **Forms:** a white pill input over the scene ("Talk to Sam…"), with a navy circular clear button.
- **Cards:**
  - White intention card with a lime checkbox.
  - Pink question card with serif text and a navy "Start" pill.
  - Plan card with an illustrated header and a scalloped cloud bottom edge.
- **Navigation:** a drawer menu with outline icons and bold labels on cream, plus floating corner icons. There's no tab bar on the home world.
- **Lists:** grouped rows on dark or cream surfaces, with progress rings and chevrons. Settings are plain iOS-like rows.
- **Timeline:** numbered **diamond markers** (◇1, ◇2) down the "Your path" journal.
- **Badges:** lime "NEW" pill, coral "Plan ends today" pill, a small number on the chevron.
- **Toasts:** a dark navy pill at the top with an icon ("You reached a milestone").
- **Dialogs:** a light blurred card with two grey pills side by side. The destructive option uses red text rather than a red fill.
- **Progress:** a pill bar with a pink fill ("Wavelength") and segmented lime squares ("Focus areas").

# Interaction Patterns
All of these are inferred from static screens.
- **Confetti bursts** on reveals and completions (pink, yellow, teal and red bits).
- Cards appear **stacked with a page-dot indicator** and swipe horizontally.
- The character reacts to what happens (waves, sits, cheers), and hint bubbles pop up next to it.
- Press states are probably slight scale-downs, and dialogs blur the background.
- **Pacing** is conversational: lines appear one bubble at a time.

# Iconography & Imagery
- **Icons:** outline, rounded caps, ~1.75px stroke (compass, sun-rise, camera, mic).
- **Imagery:** a soft 3D mascot with a round head, big simple eyes, blush marks and a chunky scarf. The world has rounded hills, puffy clouds and small flowers.
- **Illustrated moments:** sketches and characters inside cards, and cloud edges.
- **Empty states:** characters plus a short, friendly line ("We'll choose for you!").

# Copy Tone
- Short, casual and friendly: "Tap to talk", "Got you, I'll chill.", "I love that you slowed down to appreciate".
- Buttons are plain verbs ("Continue", "Choose", "Start activity", "Keep my Tolan").
- Even destructive copy is human ("This is permanent, please confirm you mean it").
- Formality is low. It's warm, a bit playful, and never clinical.

# Design Rules
## Do
- Let a **character plus a speech bubble** carry key moments: welcome, loading, completion, errors.
- Use **full-width pills** for primary actions: sky blue on paper, white on scenes. Use navy pills for compact inline actions.
- Put the **bright sky-and-hills scene** behind hero moments, and end it with a **cloud-shaped edge**.
- Use **cream paper** with faint contour lines for reading and list screens.
- Use **serif for reflective content** (questions, Scripture, journal entries) and a bold geometric sans for UI and headings.
- Use **ALL-CAPS tracked micro-labels** above titles ("INTRODUCING").
- Celebrate completions with **confetti** and a happy character reaction.
- Use pastel cards (pink, butter) for "things to do", and lime for new or done.
## Do not
- Don't use hard borders or heavy shadows. Elevation is soft and diffuse.
- Don't use square corners. Everything is at least 12px rounded, and most controls are pills.
- Don't overload a screen. Keep to one idea and one primary action.
- Don't use a red fill for destructive actions. Use red text on a neutral pill.
- Don't write formal or clinical copy.
