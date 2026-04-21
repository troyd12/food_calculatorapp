# Architecture

Single-page calorie + macro tracker. Browser-only persistence. No backend.

## Components

```
app/page.tsx (client)
├── <DailyTotals />   — subscribes to today's log, sums macros
├── <FoodSearch />    — subscribes to foods catalog, writes new log entries
└── <FoodLog />       — subscribes to today's log, writes deletions
```

Each interactive component is an independent `'use client'` boundary. They don't pass props to each other — they share state through Dexie. Adding a log entry in `<FoodSearch>` triggers live-query re-renders in `<DailyTotals>` and `<FoodLog>` automatically.

## Data

Two IndexedDB tables (`food_calculatorapp` database, version 1):

| Table | Key | Indexes |
|---|---|---|
| `foods` | `id` (string, natural key / slug) | `name` |
| `log` | `++id` (auto-increment) | `dayKey`, `loggedAt` |

### Food
Catalog row. Per-serving macros.
```ts
{ id: string; name: string; calories: number; protein: number; carbs: number; fat: number; servingSize: string; }
```

### LogEntry
One logged serving. **Macros are snapshotted at log time**, not pulled from the catalog on read — so editing a food's calorie count later doesn't rewrite history.
```ts
{ id?: number; foodId: string; foodName: string; servings: number;
  calories: number; protein: number; carbs: number; fat: number;
  loggedAt: number; dayKey: string; }
```

`dayKey = YYYY-MM-DD` in local timezone. Cheap to filter via index: `db.log.where('dayKey').equals(todayKey())`.

## Data flow

```
[seed.ts]
   └─ on first load: bulkPut(SEED_FOODS) if foods.count() === 0

[FoodSearch]
   search input (local useState)
   └─ live: db.foods.orderBy('name')  → render filtered cards
   └─ click card → db.log.add(LogEntry)

[DailyTotals]
   live: db.log.where('dayKey').equals(today) → reduce → render totals

[FoodLog]
   live: db.log.where('dayKey').equals(today).toArray().sort(desc) → render list
   delete button → db.log.delete(id)
```

Dexie's `useLiveQuery` observes the log table; any mutation fans out to all three subscribers.

## Rendering boundary

- `app/layout.tsx` — server component (static)
- `app/page.tsx` and every component under it — `'use client'` (IndexedDB is browser-only)

No SSR hydration concerns because `useLiveQuery` returns the initial default (`[]`) on first render, then re-renders with real data after the DB resolves.

## Why this shape

- **Dexie over localStorage**: structured indexes, transactions, observable queries.
- **Snapshot macros in LogEntry**: protects history from catalog edits; simple to export/audit.
- **`dayKey` string index**: avoids date-range gymnastics; fits IndexedDB's string-index sweet spot.
- **No global state library**: Dexie + live queries replace Redux/Zustand for this app's needs.
