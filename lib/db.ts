import Dexie, { type Table } from 'dexie';
import type { Food, LogEntry } from './types';

class FoodDB extends Dexie {
  foods!: Table<Food, string>;
  log!: Table<LogEntry, number>;

  constructor() {
    super('food_calculatorapp');

    this.version(1).stores({
      foods: 'id, name',
      log: '++id, dayKey, loggedAt',
    });

    // v2: add `meal` field + index for grouped queries.
    this.version(2)
      .stores({
        foods: 'id, name',
        log: '++id, dayKey, loggedAt, meal',
      })
      .upgrade(async (tx) => {
        await tx
          .table('log')
          .toCollection()
          .modify((e) => {
            if (!e.meal) e.meal = 'snack';
          });
      });
  }
}

export const db = new FoodDB();
