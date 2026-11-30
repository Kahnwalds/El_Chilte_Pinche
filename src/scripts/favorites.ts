/**
 * 
 *
 * Guarda slugs en localStorage (clave `ecp:favorites`), el más reciente primero.
 * Seguro en SSR: sin `window`/localStorage devuelve valores vacíos y no escribe.
 * Tolera datos ausentes, JSON inválido o formas inesperadas.
 * No importa el catálogo: así el bundle del cliente no carga recipes.ts.
 * Para obtener recetas usa `resolveFavorites(slugs, RECIPES)` o pasa los datos que necesites desde la página.
 *
 * EVENTO DE APLICACION
 *   Nombre : `ecp:favorites-changed` (constante FAVORITES_EVENT), en `window`.
 *   Detalle: { slugs: string[]; count: number }  (colección completa tras el cambio)
 *   Se emite en la misma pestaña tras cada add/remove/toggle exitoso. Entre pestañas
 *   se propaga con el evento nativo `storage`; usa `onFavoritesChange` para ambos.
 */

export const FAVORITES_STORAGE_KEY = 'ecp:favorites';
export const FAVORITES_EVENT = 'ecp:favorites-changed' as const;

export interface FavoritesChangeDetail {
    slugs: string[];
    count: number;
}

declare global {
    interface WindowEventMap {
        [FAVORITES_EVENT]: CustomEvent<FavoritesChangeDetail>;
    }
}

function getStorage(): Storage | null {
    try {
        return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
    } catch {
        // Cookies bloqueadas o modo privado estricto: acceder a localStorage lanza SecurityError.
        return null;
    }
}

/** Convierte cualquier valor leído en una lista limpia de slugs únicos. */
function normalize(value: unknown): string[] {
    if (!Array.isArray(value)) return [];
    const clean = value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean);
    return [...new Set(clean)];
}

function read(): string[] {
    const storage = getStorage();
    if (!storage) return [];
    try {
        const raw = storage.getItem(FAVORITES_STORAGE_KEY);
        return raw ? normalize(JSON.parse(raw)) : [];
    } catch {
        return []; // JSON inválido
    }
}

/** Persiste y notifica. Devuelve false si no se pudo guardar (SSR, cuota llena, etc.). */
function write(slugs: string[]): boolean {
    const storage = getStorage();
    if (!storage) return false;
    try {
        storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(slugs));
    } catch {
        return false;
    }
    window.dispatchEvent(
        new CustomEvent<FavoritesChangeDetail>(FAVORITES_EVENT, {
            detail: { slugs: [...slugs], count: slugs.length },
        }),
    );
    return true;
}

/** Slugs guardados, del más reciente al más antiguo. */
export function getFavorites(): string[] {
    return read();
}

export function isFavorite(slug: string): boolean {
    return read().includes(slug);
}

export function countFavorites(): number {
    return read().length;
}

/** Agrega un slug (al inicio). Si ya existía no cambia nada. Devuelve el estado final. */
export function addFavorite(slug: string): boolean {
    const current = read();
    if (current.includes(slug)) return true;
    return write([slug, ...current]);
}

/** Quita un slug. Devuelve el estado final (false = ya no es favorito). */
export function removeFavorite(slug: string): boolean {
    const current = read();
    if (!current.includes(slug)) return false;
    // Si la escritura falla, el slug sigue guardado: el estado final es true.
    return !write(current.filter((item) => item !== slug));
}

/** Alterna el estado. Devuelve el estado final: true = quedó guardada. */
export function toggleFavorite(slug: string): boolean {
    return isFavorite(slug) ? removeFavorite(slug) : addFavorite(slug);
}

/**
 * Resuelve slugs contra un catálogo, conservando el orden de `slugs`
 * y descartando los que ya no existen en el catálogo.
 */
export function resolveFavorites<T extends { slug: string }>(
    slugs: readonly string[],
    catalog: readonly T[],
): T[] {
    const bySlug = new Map(catalog.map((item) => [item.slug, item]));
    return slugs.flatMap((slug) => {
        const found = bySlug.get(slug);
        return found ? [found] : [];
    });
}

/** Cuántos slugs existen realmente en el catálogo (contador fiable ante slugs obsoletos). */
export function countResolved(slugs: readonly string[], catalog: readonly { slug: string }[]): number {
    return resolveFavorites(slugs, catalog).length;
}

/**
 * Suscribe a cambios locales y de otras pestañas. Devuelve la función para cancelar.
 * El callback recibe la colección completa y su tamaño.
 */
export function onFavoritesChange(callback: (detail: FavoritesChangeDetail) => void): () => void {
    if (typeof window === 'undefined') return () => { };

    const onLocal = (event: CustomEvent<FavoritesChangeDetail>) => callback(event.detail);
    const onStorage = (event: StorageEvent) => {
        // key === null: se limpió todo el storage.
        if (event.key !== null && event.key !== FAVORITES_STORAGE_KEY) return;
        const slugs = read();
        callback({ slugs, count: slugs.length });
    };

    window.addEventListener(FAVORITES_EVENT, onLocal);
    window.addEventListener('storage', onStorage);
    return () => {
        window.removeEventListener(FAVORITES_EVENT, onLocal);
        window.removeEventListener('storage', onStorage);
    };
}