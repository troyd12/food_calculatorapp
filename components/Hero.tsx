'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { todayKey } from '@/lib/types';
import { useCalorieGoal } from '@/lib/useCalorieGoal';

export default function Hero() {
  const [goal, setGoal] = useCalorieGoal();
  const [editing, setEditing] = useState(false);

  const entries = useLiveQuery(
    () => db.log.where('dayKey').equals(todayKey()).toArray(),
    [],
    [],
  );
  const total = entries.reduce((a, e) => a + e.calories, 0);
  const pct = goal > 0 ? total / goal : 0;

  const zoneClass =
    pct < 0.7 ? 'bg-sage' : pct <= 1 ? 'bg-honey' : 'bg-clay';
  const zoneLabel =
    pct < 0.7 ? 'On track' : pct <= 1 ? 'Approaching goal' : 'Over goal';

  const remaining = Math.max(0, goal - total);
  const over = Math.max(0, total - goal);

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="eyebrow">Today · Calories</div>
          <div className="mt-3 font-display leading-[0.9] tabular-nums">
            <span className="text-[56px] sm:text-[88px] font-semibold text-ink">
              {Math.round(total).toLocaleString()}
            </span>
            <span className="ml-2 align-top text-base sm:text-xl text-ink-muted italic">
              / {goal.toLocaleString()}
            </span>
          </div>
          <div className="mt-1 text-xs text-ink-faint uppercase tracking-eyebrow">kcal</div>
        </div>
        <div className="text-right shrink-0">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1 rounded-full border border-ink-line bg-white px-3 py-1.5 text-[11px] font-medium uppercase tracking-eyebrow text-ink-muted shadow-card transition hover:border-ink/40 hover:text-ink"
              aria-label="Edit daily calorie goal"
            >
              <PencilIcon /> Edit goal
            </button>
          ) : (
            <GoalEditor
              value={goal}
              onSave={(v) => {
                setGoal(v);
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
            />
          )}
        </div>
      </div>

      <div className="mt-6">
        <div className="relative h-2 rounded-full bg-cream-200 overflow-hidden">
          <div
            className={`absolute left-0 top-0 bottom-0 rounded-full ${zoneClass} transition-[width] duration-700 ease-out`}
            style={{ width: `${Math.min(100, pct * 100)}%` }}
          />
          {pct > 1 && (
            <div className="absolute inset-y-0 right-0 w-1 bg-clay-dark animate-pulse" />
          )}
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-eyebrow">
          <span className={pct > 1 ? 'text-clay-dark' : 'text-ink-muted'}>
            {zoneLabel}
          </span>
          <span className="tabular-nums text-ink-muted">
            {over > 0
              ? `${Math.round(over)} kcal over`
              : `${Math.round(remaining)} kcal left`}
          </span>
        </div>
      </div>
    </section>
  );
}

function GoalEditor({
  value,
  onSave,
  onCancel,
}: {
  value: number;
  onSave: (v: number) => void;
  onCancel: () => void;
}) {
  const [v, setV] = useState(String(value));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(Number.parseInt(v, 10) || value);
      }}
      className="flex items-center gap-2"
    >
      <input
        type="number"
        min={500}
        max={6000}
        step={50}
        value={v}
        onChange={(e) => setV(e.target.value)}
        autoFocus
        className="w-24 rounded-md border border-ink-line bg-white px-2 py-1 text-sm text-right tabular-nums outline-none focus:border-ink/40"
      />
      <button type="submit" className="text-xs font-medium text-ink hover:text-clay">
        Save
      </button>
      <button type="button" onClick={onCancel} className="text-xs text-ink-muted hover:text-ink">
        Cancel
      </button>
    </form>
  );
}

function PencilIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}
