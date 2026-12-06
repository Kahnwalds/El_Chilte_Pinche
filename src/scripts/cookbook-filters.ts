
//recibe los slugs guardados y el catalogo, y devuelve las recetas a mostrar

import type { Recipe } from '../types/recipe';
import { buildSearchText, matchesQuery } from '../utils/search';
import { resolveFavorites } from './favorites';

export type SavedItem = Pick<Recipe, 'slug' | 'title' | 'description' | 'category'>;

export interface CookbookFilters {
    // Texto de búsqueda ("" = sin búsqueda)
    query: string;
    // Slug de categoría ("" = todas)
    category: string;
}

// Recetas guardadas en el orden de los favoritos por la mas reciente primero
export function getSavedRecipes<T extends SavedItem>(slugs: string[], catalog: T[]): T[] {
    return resolveFavorites(slugs, catalog);
}

// Busqueda y categoría se combinan y la busqueda ignora mayusculas y acentos
export function filterSavedRecipes<T extends SavedItem>(saved: T[], filters: CookbookFilters): T[] {
    return saved.filter(
        (r) =>
            (!filters.category || r.category === filters.category) &&
            matchesQuery(buildSearchText(r), filters.query),
    );
}
