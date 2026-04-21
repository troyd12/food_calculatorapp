# Initial build — 2026-04-20

## What was built

A working single-page calorie + macro tracker at `localhost:3000`:

- Top bar showing today's kcal + protein/carbs/fat totals
- Search bar over 25 seeded common foods
- Quick-add grid — tap a food to log 1 serving
- Today's log with per-entry remove
- All data in IndexedDB via Dexie — survives page refresh

## Technical choices

### Next.js 14 + React 18 (App Router)
Pinned to 14.2.x / React 18.3.x for maximum ecosystem compatibility with Dexie React hooks. Next 15 / React 19 work too, but 14 is the "boring" choice and gets the app running with fewer surprises.

### TypeScript strict mode
`strict: true` in tsconfig. Catches data-model mismatches cheaply — important since the DB is schema'd separately from the types.

### Tailwind CSS 3 (not 4)
Tailwind 4 changed its PostCSS integration. Sticking with 3.4 keeps the config trivial (`tailwindcss` + `autoprefixer` in postcss, content globs in `tailwind.config.ts`).

### Dexie 4 + dexie-react-hooks (IndexedDB) — not localStorage
The spec said "local database so it persists across page refreshes." localStorage technically qualifies but is a string KV store — any structured query means parsing JSON on every read. Dexie gives indexed `where()` queries, transactions, and — critically — `useLiveQuery` for reactive UI. Three components subscribe to the log table; a single `db.log.add()` in `FoodSearch` reactively re-renders all three. That alone is worth the extra dependency.

### Snapshot macros in `LogEntry`
`LogEntry` duplicates the food's macro fields at log time (`calories`, `protein`, `carbs`, `fat`) rather than looking them up from `foods` on read. Reasons:
1. History shouldn't retroactively change if the catalog is edited.
2. Exports/audits are self-contained per row.
3. Deleting a food from the catalog won't orphan log entries.

Cost: slight denormalization. Acceptable for this scale.

### `dayKey` string index (`YYYY-MM-DD`, local tz)
"Entries from today" is the dominant query. A string index in local format avoids timezone-range math and fits IndexedDB's preference for string keys. `todayKey()` in `lib/types.ts` is the single source of truth for that format.

### `'use client'` on the whole interactive tree
IndexedDB isn't available in Node — SSR can't run Dexie. `app/page.tsx` is a client component, which propagates `'use client'` semantics to its children. The only server component is `app/layout.tsx`, which just wraps `<body>`.

### No state library
Dexie's live queries replace Redux/Zustand here. Each component owns its own subscription; shared state lives in the DB.

### 25 seed foods, bulkPut on first load
Chosen for breadth: chicken/rice/eggs/banana/apple/avocado/almonds/oats/Greek yogurt/milk/cheese/broccoli/spinach/sweet potato/salmon/two ground meats/black beans/olive oil/peanut butter/bread/pasta/tuna. Macros from standard references; stored per common serving size. Easy to extend — just append to `lib/foods.ts`.

### Add-serving UX — 1 tap = 1 serving
Chosen over a modal-with-quantity flow for friction. Multiple taps = multiple servings. Trade-off: no half-servings without a future "custom amount" feature (noted in CLAUDE.md).

## What was deliberately left out

- User accounts / cloud sync — spec said no login, no accounts
- Custom foods via UI — `foods.ts` is edit-and-reload for now
- Daily goal tracking / progress bars
- History across days (data exists; no UI yet)
- Barcode/USDA lookups
- PWA / offline install prompt (the app is already fully offline-capable by design, just not installable)

## Next step candidates

See CLAUDE.md "What's coming next" for the shortlist.
