import { countFavorites, onFavoritesChange } from './favorites';

/**
 * Mantiene sincronizados todos los elementos `[data-favorites-count]` con el
 * número de favoritos (encabezado, Mi Recetario, etc.). Llamar una vez por página.
 */
export function bindFavoritesCounter(selector = '[data-favorites-count]'): () => void {
    const render = (count: number) => {
        document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
            el.textContent = String(count);
        });
    };
    render(countFavorites());
    return onFavoritesChange(({ count }) => render(count));
}