'use client';

import { useEffect, useState } from 'react';
import { prettyDate } from '@/lib/types';

export default function Header() {
  const [date, setDate] = useState('');
  useEffect(() => {
    setDate(prettyDate());
  }, []);

  return (
    <header className="flex items-start justify-between gap-4 pb-8">
      <div>
        <div className="eyebrow">A simple tracker</div>
        <h1 className="mt-2 font-display text-[40px] sm:text-[56px] font-semibold leading-[0.95] tracking-tight">
          Food <span className="italic text-clay">Calculator</span>
        </h1>
      </div>
      <div className="text-right shrink-0">
        <div className="eyebrow">Today</div>
        <div className="mt-2 font-display text-sm sm:text-base italic text-ink-muted">
          {date || ' '}
        </div>
      </div>
    </header>
  );
}
