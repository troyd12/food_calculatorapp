# PLAN

## What We Built

A single-page calorie + macro tracker that runs entirely in the browser. Three ways to log food:

1. **Quick-add** — search a catalog of 25 seeded common foods, tap to log one serving.
2. **Describe** — write a plain-English meal description; Gemini returns one or more candidate food items with estimated nutrition. Confirm before logging.
3. **Photo** — upload or capture a meal image; Gemini vision identifies every visible item and estimates nutrition for the visible portion. Confirm before logging.

**Core features**

- Big kcal total with goal + color-coded progress bar (green / honey / clay zones).
- Editable daily calorie goal, persisted in `localStorage`, reactive across components.
- Per-macro bars (protein / carbs / fat) with targets derived from the goal.
- Meal categories (Breakfast / Lunch / Dinner / Snacks) auto-picked by time-of-day, overridable.
- Today's log grouped by meal, with per-meal calorie subtotals and per-entry delete.
- Empty states, loading spinners, friendly error messages for every failure mode.

**Tech stack**

- Next.js 14 (App Router) + React 18 + TypeScript (strict)
- Tailwind 3 with a custom editorial palette (clay + sage/honey/berry)
- Dexie 4 (IndexedDB) for structured local persistence + live queries
- Fraunces + Manrope via `next/font/google`
- `@google/generative-ai` for Gemini 1.5 Flash text and vision

**Files**

- `app/` — layout, page, globals, fonts, two API routes
- `components/` — 11 focused components (Header, Hero, MacroStrip, MealPicker, AddSection, QuickAdd, TextLookup, ImageUpload, AICandidateList, MealLog, Spinner)
- `lib/` — db, foods, seed, gemini, types, useCalorieGoal
- `docs/` — architecture + three dated decision logs

## What We Improved

**From phase 1 → final:** the initial build was a functional scaffold: working DB, three sections, default Tailwind look. The polish phase raised it to product quality across three passes.

### Visual identity
- Replaced generic Tailwind sans-only look with Fraunces (display serif) + Manrope (body).
- Committed to a warm cream paper ground, ink-near-black text, clay accent, and food-coded macro colors.
- Added a barely-there page-grain texture for atmosphere.
- Oversized display-serif hero kcal number as the focal point.

### Features that were missing
- Daily calorie goal with progress bar + zones.
- Per-macro bars relative to per-goal targets.
- Four meal categories with auto-picking and grouped log display.
- Proper header with app name and today's date.
- Card-style log entries with hover elevation and hidden delete.

### Micro-interactions
- Progress-bar animated fill (700 ms ease-out).
- Slide-up keyframe on new log entries.
- Underline-sliding tabs for input method.
- Active-scale buttons, hover shadow lifts, blurred overlay during image analysis.

### Consistency
- Extracted reusable `.eyebrow`, `.card`, `.btn-primary`, `.btn-ghost`, `.input` component classes.
- `tabular-nums` on every redrawn number.
- One custom event (`food-calc:goal-change`) keeps all goal-subscribing components in sync.

### Accessibility & responsive
- `role="tab"`, `aria-selected`, `aria-label` across icon-only controls.
- Keyboard focus visible on every interactive element.
- Mobile-first layout, tested cognitively at 360 px and 1440 px.

### AI path quality
- Confirm-before-log on all AI suggestions so the user catches misidentifications before they hit the totals.
- Specific, friendly error messages per failure mode (missing key, image > 8 MB, nothing identified, model error).
- JSON-only response mode + defensive parser to survive occasional stray markdown fences.

## Future Roadmap

### Near-term
- **Deploy to Vercel** — `vercel link`, push `GEMINI_API_KEY` to project env, deploy on `main`. Straightforward because the app is all Node runtime (no edge constraints).
- **Custom foods UI** — add/edit foods in the catalog without touching `lib/foods.ts`; tap a food to adjust its defaults.
- **Variable servings** — inline `-` / `+` on a log entry to log fractional or multi-serving portions without re-tapping.

### Mid-term
- **History charts** — weekly and monthly kcal + macro trend lines using the existing `dayKey` index. Minimal additional schema.
- **User preferences** — macro split (e.g. 40/30/30 vs 30/45/25), goal archive by date, preferred units (metric / imperial), optional dark mode.
- **Export / import** — CSV download of log, JSON export of entire DB for backup + transfer.
- **PWA install** — add a manifest + service worker so the app is installable; it's already fully offline-capable for quick-add and log-viewing.

### Longer-term
- **Barcode scanning** — camera-based barcode scan → USDA FDC or Open Food Facts lookup → AICandidateList. Adds a fourth input mode with no AI latency for packaged foods.
- **Recipe builder** — save a named meal made of multiple foods with servings, log the whole recipe as one tap.
- **Per-meal targets** — optional per-meal kcal/protein targets (e.g. breakfast = 25 % of goal).
- **Cloud sync** — opt-in account + sync across devices. Would require a backend; current "local only" architecture is intentional and should stay the default.
- **Multi-user / household** — shared meals, per-profile goals. Distant.

### Non-goals
- We intentionally do **not** plan to add social features, gamified streaks, or push notifications. The app's appeal is quiet, private, and respectful of the user's time.
