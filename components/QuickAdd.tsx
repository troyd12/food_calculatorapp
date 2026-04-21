'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Food, Meal } from '@/lib/types';
import { todayKey } from '@/lib/types';

export default function QuickAdd({ meal }: { meal: Meal }) {
  const [q, setQ] = useState('');
  const foods = useLiveQuery(() => db.foods.orderBy('name').toArray(), [], []);

  const needle = q.trim().toLowerCase();
  const filtered = needle === '' ? foods : foods.filter((f) => f.name.toLowerCase().includes(needle));

  async function add(food: Food) {
    const now = Date.now();
    await db.log.add({
      foodId: food.id,
      foodName: food.name,
      servings: 1,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      loggedAt: now,
      dayKey: todayKey(new Date(now)),
      meal,
    });
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search 25 common foods…"
        className="input"
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {filtered.map((food) => (
          <button
            key={food.id}
            onClick={() => add(food)}
            className="group relative overflow-hidden rounded-xl border border-ink-line bg-white p-3 text-left shadow-card transition hover:border-ink/40 hover:shadow-hover active:scale-[0.98]"
          >
            <div className="font-display text-[15px] font-medium leading-snug text-ink">
              {food.name}
            </div>
            <div className="mt-1 text-[11px] text-ink-muted">{food.servingSize}</div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] tabular-nums text-ink-muted">
                {food.calories} kcal
              </span>
              <span className="text-[10px] uppercase tracking-eyebrow text-ink-faint transition group-hover:text-clay">
                + Add
              </span>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-ink-line bg-white/50 p-6 text-center text-sm text-ink-muted">
            Nothing matches &ldquo;{q}&rdquo;. Try <span className="text-ink font-medium">Describe</span> or <span className="text-ink font-medium">Photo</span>.
          </div>
        )}
      </div>
    </div>
  );
}
