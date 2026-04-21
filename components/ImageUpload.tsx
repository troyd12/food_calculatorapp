'use client';

import { useRef, useState } from 'react';
import type { AIFoodCandidate, Meal } from '@/lib/types';
import AICandidateList from './AICandidateList';
import Spinner from './Spinner';

export default function ImageUpload({ meal }: { meal: Meal }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<AIFoodCandidate[] | null>(null);

  function clear() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setCandidates(null);
    setError(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCandidates(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setLoading(true);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await fetch('/api/food-image', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Image analysis failed');
      setCandidates(data.foods);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {!preview ? (
        <label className="group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-ink-line bg-white px-6 py-12 text-center transition hover:border-ink/40 hover:bg-cream-50">
          <UploadIcon />
          <div>
            <div className="font-display text-base font-medium text-ink">Snap or upload a meal photo</div>
            <div className="mt-1 text-[11px] text-ink-muted">
              Gemini will identify each food item · images stay on your device until you upload
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={onFile}
          />
        </label>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-ink-line shadow-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Uploaded meal" className="aspect-[16/10] w-full object-cover" />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-cream-100/70 backdrop-blur-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink shadow-card">
                <Spinner size={14} /> Analyzing photo…
              </div>
            </div>
          )}
          {!loading && (
            <button
              onClick={clear}
              className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium uppercase tracking-eyebrow text-ink-muted shadow-card hover:bg-white hover:text-ink"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-clay/30 bg-clay-tint px-4 py-3 text-sm text-clay-dark">
          {error}
        </div>
      )}

      {candidates && <AICandidateList candidates={candidates} meal={meal} onDone={clear} />}
    </div>
  );
}

function UploadIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-ink-muted transition group-hover:text-clay"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="1.6" fill="currentColor" stroke="none" />
      <path d="M3 17l5-5 4 4 3-3 6 5" />
    </svg>
  );
}
