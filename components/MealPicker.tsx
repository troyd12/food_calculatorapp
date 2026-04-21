'use client';

import type { Meal } from '@/lib/types';
import { MEALS, MEAL_LABELS } from '@/lib/types';

export default function MealPicker({
  value,
  onChange,
}: {
  value: Meal;
  onChange: (m: Meal) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Meal for new entries"
      className="inline-flex rounded-full border border-ink-line bg-white p-1 shadow-card"
    >
      {MEALS.map((m) => {
        const active = m === value;
        return (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(m)}
            className={
              'rounded-full px-3 py-1.5 text-xs font-medium transition ' +
              (active ? 'bg-ink text-cream-100 shadow-card' : 'text-ink-muted hover:text-ink')
            }
          >
            {MEAL_LABELS[m]}
          </button>
        );
      })}
    </div>
  );
}
