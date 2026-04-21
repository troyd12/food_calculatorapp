'use client';

import { useEffect, useState } from 'react';
import QuickAdd from './QuickAdd';
import TextLookup from './TextLookup';
import ImageUpload from './ImageUpload';
import MealPicker from './MealPicker';
import type { Meal } from '@/lib/types';
import { mealAt } from '@/lib/types';

type Mode = 'quick' | 'text' | 'photo';

const MODE_LABELS: Record<Mode, string> = {
  quick: 'Quick-add',
  text: 'Describe',
  photo: 'Photo',
};

const MODES: Mode[] = ['quick', 'text', 'photo'];

export default function AddSection() {
  const [mode, setMode] = useState<Mode>('quick');
  const [meal, setMeal] = useState<Meal>('snack');

  useEffect(() => {
    setMeal(mealAt());
  }, []);

  return (
    <section className="mt-10 space-y-5">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="eyebrow mb-2">Log to</div>
          <MealPicker value={meal} onChange={setMeal} />
        </div>
        <div className="ml-auto">
          <div className="eyebrow mb-2 text-right sm:text-right">Input</div>
          <div className="inline-flex border-b border-ink-line">
            {MODES.map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={
                    'relative px-3 py-2 text-[11px] font-semibold uppercase tracking-eyebrow transition ' +
                    (active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted')
                  }
                  aria-pressed={active}
                >
                  {MODE_LABELS[m]}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-px h-[2px] bg-clay" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        {mode === 'quick' && <QuickAdd meal={meal} />}
        {mode === 'text' && <TextLookup meal={meal} />}
        {mode === 'photo' && <ImageUpload meal={meal} />}
      </div>
    </section>
  );
}
