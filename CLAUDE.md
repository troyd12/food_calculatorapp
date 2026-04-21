# Food Calculator

A quiet, thoughtful calorie + macro tracker. Three ways to log: quick-add a common food, describe a meal in plain English (AI), or snap a photo (AI). Everything lives in the browser — no accounts, no cloud.

## Run

```bash
npm install
cp .env.local.example .env.local      # add GEMINI_API_KEY from https://aistudio.google.com/apikey
npm run dev
# open http://localhost:3000
```

The Gemini key is only required for Describe and Photo modes. Quick-add and logging work without it.

## Tech stack

- **Next.js 14** (App Router) + **React 18** + **TypeScript** (strict)
- **Tailwind CSS 3** with a custom editorial palette
- **Fraunces** (display serif) + **Manrope** (body sans) via `next/font/google`
- **Dexie 4** (IndexedDB) + **dexie-react-hooks** — local persistence with reactive queries
- **Google Generative AI SDK** (`@google/generative-ai`) for Gemini text + vision

## Folder structure

```
food_calculatorapp/
├── app/
│   ├── api/
│   │   ├── food-lookup/route.ts    # POST text → AI-estimated nutrition
│   │   └── food-image/route.ts     # POST image → AI-identified items + nutrition
│   ├── fonts.ts                    # Fraunces + Manrope (next/font)
│   ├── globals.css                 # Tailwind layers, .eyebrow, .card, .btn-*
│   ├── layout.tsx                  # shell + grain texture
│   └── page.tsx                    # composes the five sections
├── components/
│   ├── Header.tsx                  # app name + today's date
│   ├── Hero.tsx                    # big kcal total, goal editor, progress bar
│   ├── MacroStrip.tsx              # P / C / F bars vs targets
│   ├── MealPicker.tsx              # 4 pill tabs (Breakfast/Lunch/Dinner/Snacks)
│   ├── AddSection.tsx              # wraps MealPicker + mode tabs + the active input
│   ├── QuickAdd.tsx                # search + grid of seeded foods
│   ├── TextLookup.tsx              # describe a meal → AI
│   ├── ImageUpload.tsx             # upload/capture → AI
│   ├── AICandidateList.tsx         # shared confirm-before-logging UI
│   ├── MealLog.tsx                 # today's entries grouped by meal
│   └── Spinner.tsx
├── lib/
│   ├── db.ts                       # Dexie schema (v2 with meal index)
│   ├── foods.ts                    # 25 seed foods
│   ├── seed.ts
│   ├── gemini.ts                   # server-only: model factory + prompt + JSON parser
│   ├── types.ts                    # Food, LogEntry, Meal, AIFoodCandidate, helpers
│   └── useCalorieGoal.ts           # hook backed by localStorage + custom event
├── docs/
│   ├── ARCHITECTURE.md
│   ├── 2026-04-20-initial-build.md
│   ├── 2026-04-20-phase-2.md
│   └── 2026-04-20-phase-3-polish.md
├── PLAN.md
├── CLAUDE.md
└── .env.local.example, package.json, tsconfig.json, next.config.mjs, tailwind.config.ts, postcss.config.mjs
```

## Data model

```ts
Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack'

Food      { id, name, calories, protein, carbs, fat, servingSize }
LogEntry  { id?, foodId, foodName, servings, calories, protein, carbs, fat, loggedAt, dayKey, meal }
```

Macros are **snapshotted into `LogEntry` at log time** — editing the catalog later doesn't retroactively rewrite history. `dayKey` is `YYYY-MM-DD` (local tz), indexed for cheap "today" queries.

Calorie goal persists to `localStorage`; Hero + MacroStrip subscribe via `useCalorieGoal()` and a custom `food-calc:goal-change` event.

## API routes

- `POST /api/food-lookup` · `{ description: string }` → `{ foods: AIFoodCandidate[] }`
- `POST /api/food-image` · `multipart/form-data` (`image` file, ≤ 8 MB) → `{ foods: AIFoodCandidate[] }`

Both force `responseMimeType: 'application/json'` on Gemini and parse defensively (`lib/gemini.ts`). Errors return 4xx/5xx with a human message the UI can show verbatim.

## Design notes

Editorial / warm-minimal. Cream paper (`#FAF7F2`) with a barely-there radial grain, ink near-black text, single warm accent (clay `#B8502A`). Macros are food-coded: sage for protein, honey for carbs, berry for fat. Display serif (Fraunces, often italic) is reserved for titles and numbers; Manrope carries the body. Every number uses `tabular-nums` so they align across re-renders.

## Next steps

- **Deploy to Vercel** — `vercel link` + add `GEMINI_API_KEY` to project env, deploy from `main`.
- **History charts** — weekly/monthly kcal + macro trend lines (data is already in Dexie by `dayKey`).
- **User preferences** — macro split, goal archive, dark mode, preferred units.
- **Barcode scanning** — add a third "scan" input mode backed by USDA FDC or Open Food Facts.
- **Custom foods UI** — add/edit foods in the catalog without touching `lib/foods.ts`.
- **PWA install** — manifest + service worker; the app is already fully offline-capable.
