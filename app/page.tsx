'use client';

import { useEffect } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import MacroStrip from '@/components/MacroStrip';
import AddSection from '@/components/AddSection';
import MealLog from '@/components/MealLog';
import { seedIfEmpty } from '@/lib/seed';

export default function Home() {
  useEffect(() => {
    seedIfEmpty();
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-5 py-8 sm:px-6 sm:py-12">
      <Header />
      <Hero />
      <MacroStrip />
      <AddSection />
      <MealLog />
      <footer className="mt-20 flex items-center justify-between border-t border-ink-line pt-5 text-[11px] uppercase tracking-eyebrow text-ink-faint">
        <span>Data stays in this browser</span>
        <span>No accounts · no sync</span>
      </footer>
    </main>
  );
}
