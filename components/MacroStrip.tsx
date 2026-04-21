'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { todayKey } from '@/lib/types';
import { useCalorieGoal } from '@/lib/useCalorieGoal';

export default function MacroStrip() {
  const [goal] = useCalorieGoal();

  const entries = useLiveQuery(
    () => db.log.where('dayKey').equals(todayKey()).toArray(),
    [],
    [],
  );

  const totals = entries.reduce(
    (a, e) => ({ protein: a.protein + e.protein, carbs: a.carbs + e.carbs, fat: a.fat + e.fat }),
    { protein: 0, carbs: 0, fat: 0 },
  );

  const targets = {
    protein: Math.max(1, Math.round((goal * 0.3) / 4)),
    carbs: Math.max(1, Math.round((goal * 0.45) / 4)),
    fat: Math.max(1, Math.round((goal * 0.25) / 9)),
  };

  return (
    <section className="mt-10 space-y-3">
      <MacroRow label="Protein" value={totals.protein} target={targets.protein} bar="bg-sage" rail="bg-sage-tint" />
      <MacroRow label="Carbs"   value={totals.carbs}   target={targets.carbs}   bar="bg-honey" rail="bg-honey-tint" />
      <MacroRow label="Fat"     value={totals.fat}     target={targets.fat}     bar="bg-berry" rail="bg-berry-tint" />
    </section>
  );
}

function MacroRow({
  label, value, target, bar, rail,
}: { label: string; value: number; target: number; bar: string; rail: string }) {
  const pct = Math.min(1, value / target);
  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <div className="w-[72px] shrink-0">
        <div className="eyebrow">{label}</div>
      </div>
      <div className="flex-1">
        <div className={`relative h-1.5 rounded-full overflow-hidden ${rail}`}>
          <div
            className={`absolute inset-y-0 left-0 rounded-full ${bar} transition-[width] duration-700 ease-out`}
            style={{ width: `${pct * 100}%` }}
          />
        </div>
      </div>
      <div className="w-24 shrink-0 text-right text-xs tabular-nums">
        <span className="font-semibold text-ink">{Math.round(value)}</span>
        <span className="text-ink-faint"> / {target}g</span>
      </div>
    </div>
  );
}
