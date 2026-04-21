import { NextResponse } from 'next/server';
import { getGeminiModel, NUTRITION_SCHEMA, parseFoods } from '@/lib/gemini';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('image');
    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: 'No image was attached.' },
        { status: 400 },
      );
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'That image is over 8 MB — try a smaller photo.' },
        { status: 413 },
      );
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const mimeType = file.type && file.type.startsWith('image/') ? file.type : 'image/jpeg';

    const model = getGeminiModel();
    const prompt = `You are a nutrition-aware food vision assistant.
Identify EACH distinct edible item visible in the photo. Estimate nutrition for the portion visible (not a generic reference serving). Describe the portion you see in "servingSize".
Return one JSON object per item. Skip non-food items and packaging.

${NUTRITION_SCHEMA}`;

    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType, data: buf.toString('base64') } },
    ]);
    const text = result.response.text();
    const foods = parseFoods(text);

    if (foods.length === 0) {
      return NextResponse.json(
        { error: "I couldn't identify any food in this photo — try a clearer shot with the food in frame." },
        { status: 422 },
      );
    }
    return NextResponse.json({ foods });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    console.error('/api/food-image error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
