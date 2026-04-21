'use client';

import { useState } from 'react';
import type { AIFoodCandidate, Meal } from '@/lib/types';
import AICandidateList from './AICandidateList';
import Spinner from './Spinner';

export default function TextLookup({ meal }: { meal: Meal }) {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<AIFoodCandidate[] | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim() || loading) return;
    setLoading(true);
    setError(null);
    setCandidates(null);
    try {
      const res = await fetch('/api/food-lookup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ description: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Lookup failed');
      setCandidates(data.foods);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={'e.g. "two slices of pepperoni pizza and a coke"'}
          className="input flex-1"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !q.trim()}
          className="btn-primary sm:w-auto"
        >
          {loading ? <Spinner size={14} /> : <SearchIcon />}
          {loading ? 'Thinking…' : 'Look up'}
        </button>
      </form>
      {error && <ErrorBox text={error} />}
      {candidates && (
        <AICandidateList
          candidates={candidates}
          meal={meal}
          onDone={() => {
            setCandidates(null);
            setQ('');
          }}
        />
      )}
      {!error && !candidates && !loading && (
        <p className="text-[11px] text-ink-faint">
          Tip: multi-food descriptions work best — &ldquo;a bowl of oatmeal with blueberries and honey&rdquo;.
        </p>
      )}
    </div>
  );
}

function ErrorBox({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-clay/30 bg-clay-tint px-4 py-3 text-sm text-clay-dark">
      {text}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
