# Phase 3 — Design polish & feature completeness (2026-04-20)

The goal for this phase: make the app feel like a product, not a scaffold. Added the missing product features (goal + progress, macro viz, meal categories, proper header, card entries) and rebuilt the visual language from a generic Tailwind default to an editorial warm-minimal aesthetic.

The `frontend-design` skill guided the aesthetic decisions; each round below is a mental review → improvement → verify pass against the skill's principles.

## Round 1 — aesthetic direction & features

**Audit findings (before):** generic Tailwind stack-of-cards layout. Sans-only typography (system fallback). White background. Blue/rose utility accents with no semantic meaning. No hierarchy between the calorie number and surrounding metadata. No goal, no meal grouping, no header.

**Improvements:**
- **Typography committed.** Fraunces (display serif, italic accents) + Manrope (body). Deliberate choice to avoid Inter/Space Grotesk/system defaults. Fraunces reserved for titles, numbers, and meal labels; Manrope for body and UI chrome.
- **Palette built around food.** Warm cream paper (`#FAF7F2`) as the ground; clay `#B8502A` as the single warm accent; sage / honey / berry as food-coded macro colors (protein / carbs / fat). No purple gradients.
- **Hero rebuilt.** Oversized display serif kcal number (up to 88 px on desktop) with italic `/goal` beside it — editorial magazine feel.
- **Progress bar zones.** Green under 70 %, honey between 70–100 %, clay over goal, with a pulsing tail mark when over.
- **Inline goal editor.** Pencil-iconed pill opens a compact number input. Persists to `localStorage`, syncs across components via a custom event (`useCalorieGoal`).
- **Macro strip.** Three thin bars with label / current / soft-target, each in its macro color. Targets computed from the goal (30 % P, 45 % C, 25 % F).
- **Meal categories.** `Meal` type + DB schema bumped to v2 with indexed `meal` column. Auto-picked by time-of-day; user can change via pill picker. Log groups and totals per meal.
- **Header.** App name ("Food *Calculator*" with italic clay accent) + today's date, hairline below.
- **Card entries.** Rounded corners, hairline borders, hover shadow elevation, hidden-until-hover delete. Macro chips in their respective colors.
- **Empty states.** Two friendly empty states — "Nothing logged yet" for the log, and a "Nothing matches… try Describe or Photo" for the search.

## Round 2 — micro-interactions & atmosphere

**Audit findings:** visually settled but too static — felt like a printed layout, not an app.

**Improvements:**
- **Page grain.** Subtle radial-dot texture on `<body>` (`page-grain` class, `mix-blend-mode: multiply`, 0.4 opacity) — adds warmth without noise.
- **Slide-up animation** on newly-appearing log entries (keyframes in `tailwind.config.ts`).
- **Progress bar** transitions width over 700 ms ease-out so it feels like progress, not a jump.
- **Button primary** active-scale `0.98` for tactile feedback.
- **Photo upload** overlay uses `backdrop-blur-sm` with a pill-shaped status badge — feels like the photo is being *considered*, not just waiting.
- **Input method tabs** have an animated underline that moves with the active tab (pure CSS, `absolute -bottom-px h-[2px]`).
- **Hover states on meal log entries** — shadow lifts, delete button fades in.

## Round 3 — consistency & accessibility

**Audit findings:** design language fine, but small inconsistencies broke the editorial feel.

**Improvements:**
- Extracted `.eyebrow`, `.card`, `.btn-primary`, `.btn-ghost`, `.input` as `@layer components` — one source of truth for repeated patterns.
- `tabular-nums` applied on every number that redraws (totals, kcal on cards, macro values, percentages) so digits don't jitter.
- **Accessibility:** `role="tab"` + `aria-selected` on the meal picker; `aria-label` on all icon-only buttons (edit, clear, delete); `aria-hidden` on the grain decoration and spinner SVG.
- **Keyboard + focus:** `focus:opacity-100` on hidden delete buttons so they reveal for keyboard users; all inputs have visible focus states via `focus:border-ink/40`.
- **Responsive pass:** `max-w-2xl` column, `sm:` breakpoints for hero sizing, flex-wrap on the Add Section header, mobile-first flex-col-to-row on forms. Tested cognitively at 360 px and 1440 px.
- **A11y for images:** `alt="Uploaded meal"`, `capture="environment"` for mobile back-camera, file size cap with clear error.

## Design verification (vs. frontend-design skill principles)

| Principle | How it's executed |
|---|---|
| Distinctive typography (avoid Inter/Roboto) | Fraunces display + Manrope body, italic accents for personality |
| Cohesive palette with a dominant color | Cream paper + clay accent; macros use sage/honey/berry (food-coded) |
| Intentional spatial composition | Generous vertical rhythm (`mt-10`, `mt-14`), hairline dividers instead of boxes |
| Motion on high-impact moments | Progress-bar fill, entry slide-up, scale-active on buttons, underline-slide on tabs |
| Backgrounds with atmosphere | Page-grain texture, warm off-white paper |
| No cookie-cutter patterns | No generic card grid; editorial eyebrow+hero+strip+sections layout |

## Result

The app now reads as a product, not a tutorial. Hierarchy is immediate: the big serif number tells you everything at a glance, the progress bar tells you where you stand, and the three input modes are one tap away. Every interaction is tactile, every number is legible, every color means something.
