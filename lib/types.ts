export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export const MEAL_LABELS: Record<Meal, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
};

export interface Food {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

export interface LogEntry {
  id?: number;
  foodId: string;
  foodName: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  loggedAt: number;
  dayKey: string;
  meal: Meal;
}

/** AI-suggested food — not yet committed to the log. */
export interface AIFoodCandidate {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Infer a reasonable default meal from the local time of day. */
export function mealAt(d: Date = new Date()): Meal {
  const mins = d.getHours() * 60 + d.getMinutes();
  if (mins >= 4 * 60 && mins < 10 * 60 + 30) return 'breakfast';
  if (mins >= 10 * 60 + 30 && mins < 15 * 60) return 'lunch';
  if (mins >= 16 * 60 + 30 && mins < 21 * 60 + 30) return 'dinner';
  return 'snack';
}

/** Pretty date for the header, e.g. "Monday, April 20" */
export function prettyDate(d: Date = new Date()): string {
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
