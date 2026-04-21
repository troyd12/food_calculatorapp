'use client';

import { useState } from 'react';
import type { AIFoodCandidate, Meal } from '@/lib/types';
import { todayKey } from '@/lib/types';
import { db } from '@/lib/db';
import Spinner from './Spinner';

export default function AICandidateList({
  candidates,
  meal,
  onDone,
}: {
  candidates: AIFoodCandidate[];
  meal: Meal;
  onDone: () => void;
}) {
  const [selected, setSelected] = useState<Set<number>>(
    () => new Set(candidates.map((_, i) => i)),
  );
  const [adding, setAdding] = useState(false);

  function toggle(i: number) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  }

  async function addAll() {
    setAdding(true);
    const now = Date.now();
    const dk = todayKey(new Date(now));
    const rows = candidates
      .map((c, i) => ({ c, i }))
      .filter(({ i }) => selected.has(i))
      .map(({ c, i }) => ({
        foodId: `ai-${now}-${i}`,
        foodName: c.name,
        servings: 1,
        calories: c.calories,
        protein: c.protein,
        carbs: c.carbs,
        fat: c.fat,
        loggedAt: now + i,
        dayKey: dk,
        meal,
      }));
    await db.log.bulkAdd(rows);
    setAdding(false);
    onDone();
  }

  if (candidates.length === 0) return null;

  return (
    <div className="card p-4">
      <div className="eyebrow">
        {candidates.length === 1 ? '1 item detected' : `${candidates.length} items detected`} · confirm before logging
      </div>
      <ul className="mt-3 divide-y divide-ink-line">
        {candidates.map((c, i) => (
          <li key={i} className="py-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={selected.has(i)}
                onChange={() => toggle(i)}
                className="mt-1 h-4 w-4 rounded border-ink-line accent-ink"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[15px] font-medium text-ink">{c.name}</div>
                <div className="mt-0.5 text-[11px] text-ink-muted">
                  {c.servingSize} · <span className="tabular-nums">{c.calories} kcal</span>
                </div>
                <div className="mt-1 flex gap-3 text-[11px] tabular-nums">
                  <span className="text-sage"><span className="text-[9px] font-bold uppercase tracking-eyebrow mr-1">P</span>{Math.round(c.protein)}g</span>
                  <span className="text-honey"><span className="text-[9px] font-bold uppercase tracking-eyebrow mr-1">C</span>{Math.round(c.carbs)}g</span>
                  <span className="text-berry"><span className="text-[9px] font-bold uppercase tracking-eyebrow mr-1">F</span>{Math.round(c.fat)}g</span>
                </div>
              </div>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-2">
        <button onClick={addAll} disabled={adding || selected.size === 0} className="btn-primary flex-1">
          {adding && <Spinner size={14} />}
          {adding ? 'Adding…' : selected.size === 0 ? 'Nothing selected' : `Add ${selected.size} to log`}
        </button>
        <button onClick={onDone} className="btn-ghost">
          Cancel
        </button>
      </div>
    </div>
  );
}
