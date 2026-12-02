import type { Recipe } from '../types/recipe';

export const SEARCH_PARAM = 'q';
export function normalizeText(value: string): string {
    return value

        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim();

}

// texto normalizado
export function buildSearchText(recipe: Pick<Recipe, 'title' | 'description'>): string {
    return normalizeText(`${recipe.title} ${recipe.description}`);
}
// todas las palabras de la query deben aparecer en el texto
export function matchesQuery(searchText: string, query: string): boolean {
    const tokens = normalizeText(query).split(' ').filter(Boolean);
    return tokens.length === 0 || tokens.every((token) => searchText.includes(token))
}

export function filterRecipes<T extends Pick<Recipe, 'title' | 'description'>>(
    recipes: readonly T[],
    query: string,
): T[] {
    return recipes.filter((recipe) => matchesQuery(buildSearchText(recipe), query));
}