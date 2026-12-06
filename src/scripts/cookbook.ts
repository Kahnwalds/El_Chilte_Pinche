/**
 * Conecta CookbookHeader (contador, búsqueda, chips) con SavedRecipesGrid
 * (tarjetas, estados vacíos y paginación) en /mi-recetario
 *
 * La colección sale únicamente de los slugs guardados como favoritos
 * y se refresca sola cuando se agrega o quita una receta
 */
import { getFavorites, onFavoritesChange } from './favorites';
import { filterSavedRecipes, getSavedRecipes, type CookbookFilters, type SavedItem } from './cookbook-filters';
import { paginate } from './recipe-filters';
import { pageFromClick, updatePagination } from './pagination';

type Item = SavedItem & { element: HTMLElement };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function initCookbook(): void {
    const found = document.querySelector<HTMLElement>('[data-recipe-list]');
    if (!found) return;
    const list: HTMLElement = found;

    const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
    const $$ = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];

    // Catalogo completo leido de las tarjetas que imprime el servidor
    const catalog: Item[] = $$('[data-recipe-item]').map((el) => ({
        element: el,
        slug: el.dataset.slug ?? '',
        title: el.dataset.title ?? '',
        description: el.dataset.description ?? '',
        category: el.dataset.category as Item['category'],
    }));

    const search = $<HTMLInputElement>('[data-cookbook-search]');
    let slugs = getFavorites();
    let filters: CookbookFilters = { query: '', category: '' };
    let page = 1;

    function render() {
        const saved = getSavedRecipes(slugs, catalog);
        const results = filterSavedRecipes(saved, filters);
        const p = paginate(results.length, page);
        page = p.page;

        // Ordena las tarjetas como los favoritos y muestra solo la página actual.
        list.append(...results.map((item) => item.element));
        catalog.forEach((item) => (item.element.hidden = true));
        results.slice(p.start, p.end).forEach((item) => (item.element.hidden = false));

        // Encabezado
        $('[data-cookbook-count]').textContent = plural(saved.length, 'receta guardada', 'recetas guardadas');
        $('[data-cookbook-tools]').hidden = saved.length === 0;
        $$('[data-filter-group]').forEach((chip) => {
            chip.setAttribute('aria-pressed', String((chip.dataset.filter ?? '') === filters.category));
        });
        const filtering = Boolean(filters.query.trim() || filters.category);
        $('[data-cookbook-status]').textContent =
            saved.length === 0
                ? ''
                : filtering
                    ? `${plural(results.length, 'resultado', 'resultados')} de ${plural(saved.length, 'receta guardada', 'recetas guardadas')}`
                    : `Mostrando ${p.start + 1}–${p.end} de ${saved.length}`;

        // Grid, estados vacíos y paginación
        list.hidden = results.length === 0;
        $('[data-cookbook-empty]').hidden = saved.length > 0;
        $('[data-cookbook-no-results]').hidden = saved.length === 0 || results.length > 0;
        updatePagination(page, p.totalPages);
    }

    function setFilter(change: Partial<CookbookFilters>) {
        filters = { ...filters, ...change };
        page = 1; // un cambio de busqueda o categoria vuelve a la primera pagina
        render();
    }

    // La busqueda reacciona al escribir
    search.addEventListener('input', () => setFilter({ query: search.value }));

    document.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const chip = target?.closest<HTMLElement>('[data-filter-group]');
        const nextPage = pageFromClick(target, page);

        if (chip) setFilter({ category: chip.dataset.filter ?? '' });
        else if (nextPage !== null) {
            page = nextPage;
            render();
            list.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });

    // Se agregó o quitó un favorito (en esta página o en otra pestaña)
    onFavoritesChange((detail) => {
        slugs = detail.slugs;
        render();
    });

    // Al regresar con el botón "atrás" el navegador puede mostrar la página guardada en memoria
    window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;
        slugs = getFavorites();
        render();
    });

    render();
}
