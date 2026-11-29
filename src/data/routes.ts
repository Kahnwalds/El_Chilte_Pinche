export const ROUTES = {
    home: '/',
    recipes: '/recetas',
    categories: '/categorias',
    cookbook: '/mi-recetario',
    about: '/#nosotros'
} as const;

export type RouteKey = keyof typeof ROUTES;
export const recipeUrl = (slug: string): string => `${ROUTES.recipes}/${slug}`;

export const searchUrl = (query: string): string => `${ROUTES.recipes}?q=${encodeURIComponent(query.trim())}`;

export interface NavLink {
    key: RouteKey;
    label: string;
    href: string;
}

/** 
 * entradas del menu principal en orden 
**/
export const NAV_LINKS: readonly NavLink[] = [
    { key: 'home', label: 'Inicio', href: ROUTES.home },
    { key: 'recipes', label: 'Recetas', href: ROUTES.recipes },
    { key: 'categories', label: 'Categorías', href: ROUTES.categories },
    { key: 'about', label: 'Nosotros', href: ROUTES.about },
];

/** aca pregunta si la entrada de menu corresponde a la pagina actual
 * el "Nosotros es un ancla de inicio, nunca marca como pagina actual"
 * recetas tambien esta activa en /recetas/<slug>/
 */
export function isActiveRoute(key: RouteKey, pathname: string): boolean {
    if (key === 'about') return false;
    if (key === 'home') return pathname === ROUTES.home;
    return pathname.startsWith(ROUTES[key]);
}