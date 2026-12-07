import type { Recipe } from '../types/recipe';

/** Hash estable (determinista) para ordenar candidatos sin usar azar. */
function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Devuelve siempre `count` recetas para "Acompáñalo con".
 * 1) Primero las de `pairingSlugs` (si existen y son válidas).
 * 2) Si faltan, completa con otras recetas del catálogo, priorizando categorías
 *    distintas a la receta actual y a las ya elegidas. El orden es estable:
 *    la misma receta siempre sugiere lo mismo.
 */
export function getRelatedRecipes(recipe: Recipe, catalog: Recipe[], count = 3): Recipe[] {
  const selected: Recipe[] = [];
  const isTaken = (r: Recipe) => r.slug === recipe.slug || selected.some((s) => s.slug === r.slug);

  for (const slug of recipe.pairingSlugs ?? []) {
    const found = catalog.find((r) => r.slug === slug);
    if (found && !isTaken(found) && selected.length < count) selected.push(found);
  }

  while (selected.length < count) {
    const candidates = catalog.filter((r) => !isTaken(r));
    if (candidates.length === 0) break;

    const usedCategories = new Set<string>([recipe.category, ...selected.map((s) => s.category)]);
    const fresh = candidates.filter((r) => !usedCategories.has(r.category));
    const pool = fresh.length > 0 ? fresh : candidates;

    pool.sort((a, b) => hash(recipe.slug + a.slug) - hash(recipe.slug + b.slug));
    selected.push(pool[0]);
  }

  return selected;
}
