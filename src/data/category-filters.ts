/**
 * Claves de filtro de categoría para la aplicación web.
 */
export const CATEGORY_FILTERS =[
    {key: 'carne', label: 'Carne'},
    {key: 'caliente', label: 'Caliente'},
    {key: 'frio', label: 'Frío'},
    {key: 'dulce', label: 'Dulce'},
    {key: 'lacteo', label: 'Lácteo'},
    {key: 'chile', label: 'Con chile'},
    {key: 'harina', label: 'De harina'},
] as const;

export type CategoryFilterKey = (typeof CATEGORY_FILTERS)[number]['key'];

/**Valor de "Todas:" sin filtro */
export const ALL_CATEGORIES_FILTER = '' as const;