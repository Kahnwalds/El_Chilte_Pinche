import type { Ingredient } from '../types/recipe';

/** "1.5 l", "2 taza", "500 g" — o solo la cantidad/nombre si faltan datos. */
export function formatQuantity(ingredient: Pick<Ingredient, 'quantity' | 'unit'>): string {
  const { quantity, unit } = ingredient;
  if (quantity === undefined) return '';
  const value = Number.isInteger(quantity) ? String(quantity) : String(quantity).replace('.', ',');
  return unit ? `${value} ${unit}` : value;
}

/** 135 → "2 h 15 min", 45 → "45 min". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
