'use client';

import { useEffect, useState } from 'react';

const KEY = 'calorieGoal';
const EVT = 'food-calc:goal-change';
const DEFAULT_GOAL = 2000;

export function useCalorieGoal(): [number, (v: number) => void] {
  const [goal, setGoal] = useState<number>(DEFAULT_GOAL);

  useEffect(() => {
    const read = () => {
      const v = window.localStorage.getItem(KEY);
      setGoal(v ? Number.parseInt(v, 10) || DEFAULT_GOAL : DEFAULT_GOAL);
    };
    read();
    window.addEventListener(EVT, read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener(EVT, read);
      window.removeEventListener('storage', read);
    };
  }, []);

  function update(v: number) {
    const clamped = Math.max(500, Math.min(6000, Math.round(v)));
    window.localStorage.setItem(KEY, String(clamped));
    window.dispatchEvent(new CustomEvent(EVT));
    setGoal(clamped);
  }

  return [goal, update];
}
