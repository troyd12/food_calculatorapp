'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { LogEntry, Meal } from '@/lib/types';
import { MEALS, MEAL_LABELS, todayKey } from '@/lib/types';

export default function MealLog() {
  const entries = useLiveQuery(
    async () => {
      const arr = await db.log.where('dayKey').equals(todayKey()).toArray();
      return arr.sort((a, b) => a.loggedAt - b.loggedAt);
    },
    [],
    [],
  );

  const grouped: Record<Meal, LogEntry[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
  for (const e of entries) grouped[e.meal]?.push(e);
  const nonEmpty = MEALS.filter((m) => grouped[m].length > 0);

  if (entries.length === 0) {
    return (
      <section className="mt-14 rounded-2xl border border-dashed border-ink-line bg-cream-50 px-6 py-12 text-center">
        <div className="eyebrow">Today</div>
        <h3 className="mt-3 font-display text-xl font-medium text-ink">Nothing logged yet.</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
          Tap a food above, describe a meal in plain English, or snap a photo — everything stays on this device.
        </p>
      </section>
    );
  }

  return (
    <section className="mt-14 space-y-8">
      <div>
        <div className="eyebrow">Today&apos;s plate</div>
        <h2 className="mt-1 font-display text-2xl font-medium text-ink">
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}, by meal
        </h2>
      </div>
      {nonEmpty.map((m) => (
        <MealSection key={m} meal={m} entries={grouped[m]} />
      ))}
    </section>
  );
}

function MealSection({ meal, entries }: { meal: Meal; entries: LogEntry[] }) {
  const cal = entries.reduce((a, e) => a + e.calories, 0);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 border-b border-ink-line pb-2">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-lg font-medium text-ink">{MEAL_LABELS[meal]}</h3>
          <span className="text-[11px] tabular-nums uppercase tracking-eyebrow text-ink-faint">
            {entries.length} {entries.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <span className="text-sm tabular-nums text-ink-muted">
          <span className="font-semibold text-ink">{Math.round(cal)}</span> kcal
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {entries.map((e) => (
          <EntryCard key={e.id} entry={e} />
        ))}
      </ul>
    </div>
  );
}

function EntryCard({ entry }: { entry: LogEntry }) {
  return (
    <li className="group flex items-center justify-between gap-3 rounded-xl border border-ink-line bg-white px-4 py-3 shadow-card transition hover:shadow-hover animate-slide-up">
      <div className="min-w-0 flex-1">
        <div className="truncate font-display text-[15px] font-medium text-ink">{entry.foodName}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] tabular-nums">
          <span className="text-ink-muted">{entry.servings}×</span>
          <span className="text-sage"><span className="mr-1 text-[9px] font-bold uppercase tracking-eyebrow">P</span>{Math.round(entry.protein)}g</span>
          <span className="text-honey"><span className="mr-1 text-[9px] font-bold uppercase tracking-eyebrow">C</span>{Math.round(entry.carbs)}g</span>
          <span className="text-berry"><span className="mr-1 text-[9px] font-bold uppercase tracking-eyebrow">F</span>{Math.round(entry.fat)}g</span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-sm tabular-nums font-semibold text-ink">
          {Math.round(entry.calories)}
          <span className="ml-1 text-[11px] font-normal text-ink-muted">kcal</span>
        </div>
        <button
          onClick={() => entry.id != null && db.log.delete(entry.id)}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-transparent text-ink-faint opacity-0 transition focus:opacity-100 group-hover:opacity-100 hover:border-ink-line hover:text-clay"
          aria-label={`Remove ${entry.foodName}`}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      </div>
    </li>
  );
}
