import type { Recipe } from '../types/recipe';
import { buildSearchText, matchesQuery } from '../utils/search';

export const PAGE_SIZE = 9;

export const SORT_OPTIONS = [
    { value: 'recomendadas', label: 'Recomendadas' },
    { value: 'nombre-asc', label: 'Nombre (A–Z)' },
    { value: 'nombre-desc', label: 'Nombre (Z–A)' },
    { value: 'tiempo-asc', label: 'Tiempo: menor a mayor' },
    { value: 'tiempo-desc', label: 'Tiempo: mayor a menor' },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]['value'];

// "" en category / region / spice significa "todas"
export interface Filters {
    query: string;
    category: string;
    region: string;
    spice: string;
    sort: SortOption;
}

export const DEFAULT_FILTERS: Filters = {
    query: '',
    category: '',
    region: '',
    spice: '',
    sort: 'recomendadas',
};

export type CatalogItem = Pick<
    Recipe,
    'title' | 'description' | 'category' | 'region' | 'spiceLevel' | 'prepTimeMinutes'
>;


export function filterRecipes<T extends CatalogItem>(recipes: T[], filters: Filters): T[] {
    return recipes.filter(
        (r) =>
            (!filters.category || r.category === filters.category) &&
            (!filters.region || r.region === filters.region) &&
            (!filters.spice || r.spiceLevel === filters.spice) &&
            matchesQuery(buildSearchText(r), filters.query),
    );
}

// devuelve una copia ordenada "recomendadas" conserva el orden original
export function sortRecipes<T extends CatalogItem>(recipes: T[], sort: SortOption): T[] {
    const byName = (a: T, b: T) => a.title.localeCompare(b.title, 'es');
    const byTime = (a: T, b: T) => a.prepTimeMinutes - b.prepTimeMinutes;
    const list = [...recipes];

    if (sort === 'nombre-asc') list.sort(byName);
    if (sort === 'nombre-desc') list.sort((a, b) => byName(b, a));
    if (sort === 'tiempo-asc') list.sort(byTime);
    if (sort === 'tiempo-desc') list.sort((a, b) => byTime(b, a));
    return list;
}

// Calcula la página visible. Una página fuera de rango se ajusta a 1…totalPages
export function paginate(totalItems: number, page: number, pageSize = PAGE_SIZE) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const current = Math.min(Math.max(1, page || 1), totalPages);
    const start = (current - 1) * pageSize;
    return { page: current, totalPages, start, end: Math.min(start + pageSize, totalItems) };
}
