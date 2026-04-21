import { db } from './db';
import { SEED_FOODS } from './foods';

export async function seedIfEmpty(): Promise<void> {
  const count = await db.foods.count();
  if (count === 0) {
    await db.foods.bulkPut(SEED_FOODS);
  }
}
