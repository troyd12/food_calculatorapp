import { NextResponse } from 'next/server';
import { getGeminiModel, NUTRITION_SCHEMA, parseFoods } from '@/lib/gemini';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    if (!description) {
      return NextResponse.json(
        { error: 'Please describe what you ate.' },
        { status: 400 },
      );
    }

    const model = getGeminiModel();
    const prompt = `You are a nutrition lookup assistant.
Estimate the nutrition for this meal description. If it contains multiple distinct foods, return each as a separate item.

Meal: ${description}

${NUTRITION_SCHEMA}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const foods = parseFoods(text);

    if (foods.length === 0) {
      return NextResponse.json(
        { error: "I couldn't identify any foods from that description — try being more specific." },
        { status: 422 },
      );
    }
    return NextResponse.json({ foods });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    console.error('/api/food-lookup error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
