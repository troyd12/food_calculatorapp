import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIFoodCandidate } from './types';

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

export function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set. Add it to .env.local — see .env.local.example.',
    );
  }
  return new GoogleGenerativeAI(apiKey).getGenerativeModel({
    model: MODEL,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  });
}

export const NUTRITION_SCHEMA = `
Respond with ONLY valid JSON shaped exactly like this:
{
  "foods": [
    {
      "name": string,
      "calories": number,
      "protein": number,
      "carbs": number,
      "fat": number,
      "servingSize": string
    }
  ]
}

Rules:
- "calories" is kcal per the serving described in "servingSize".
- "protein" / "carbs" / "fat" are grams per the same serving.
- Round "calories" to the nearest integer; one decimal for macros is fine.
- "servingSize" is a human phrase like "100 g", "1 cup", "1 medium", "2 slices".
- If multiple distinct foods are present, return each as its own object.
- Never include commentary, markdown, or code fences.
`.trim();

export function parseFoods(raw: string): AIFoodCandidate[] {
  const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try {
    const obj = JSON.parse(cleaned);
    const list = Array.isArray(obj?.foods) ? obj.foods : Array.isArray(obj) ? obj : [];
    return list
      .map((f: unknown): AIFoodCandidate | null => {
        if (!f || typeof f !== 'object') return null;
        const r = f as Record<string, unknown>;
        const name = typeof r.name === 'string' ? r.name.trim() : '';
        if (!name) return null;
        const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : 0);
        return {
          name,
          calories: Math.max(0, Math.round(num(r.calories))),
          protein: Math.max(0, num(r.protein)),
          carbs: Math.max(0, num(r.carbs)),
          fat: Math.max(0, num(r.fat)),
          servingSize: typeof r.servingSize === 'string' && r.servingSize.trim() !== '' ? r.servingSize.trim() : '1 serving',
        };
      })
      .filter(Boolean) as AIFoodCandidate[];
  } catch {
    return [];
  }
}
