import {
    DEFAULT_FILTERS,
    filterRecipes,
    paginate,
    sortRecipes,
    type CatalogItem,
    type Filters,
} from './recipe-filters';
import { SEARCH_PARAM } from '../utils/search';

type Item = CatalogItem & { element: HTMLElement };

export function initRecipeCatalog(): void {
    const found = document.querySelector<HTMLElement>('[data-recipe-list]');
    if (!found) return;
    const list: HTMLElement = found;

    const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
    const $$ = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];

    const items: Item[] = $$('[data-recipe-item]').map((el) => ({
        element: el,
        title: el.dataset.title ?? '',
        description: el.dataset.description ?? '',
        category: el.dataset.category as Item['category'],
        region: el.dataset.region as Item['region'],
        spiceLevel: el.dataset.spice as Item['spiceLevel'],
        prepTimeMinutes: Number(el.dataset.prepTime),
    }));

    // El buscador del header llega como ?q=
    const query = new URLSearchParams(location.search).get(SEARCH_PARAM)?.trim() ?? '';
    let filters: Filters = { ...DEFAULT_FILTERS, query };
    let page = 1;

    function render() {
        const results = sortRecipes(filterRecipes(items, filters), filters.sort);
        const p = paginate(results.length, page);
        page = p.page;

        // Reordena las tarjetas y muestra solo las de la página actual
        list.append(...results.map((item) => item.element));
        items.forEach((item) => (item.element.hidden = true));
        results.slice(p.start, p.end).forEach((item) => (item.element.hidden = false));

        // Encabezado
        $$('[data-filter-group]').forEach((chip) => {
            const field = chip.dataset.filterGroup as keyof Filters;
            chip.setAttribute('aria-pressed', String((chip.dataset.filter ?? '') === filters[field]));
        });
        const total = results.length;
        $('[data-catalog-count]')!.textContent = `${total} ${total === 1 ? 'receta' : 'recetas'}`;
        $('[data-catalog-status]')!.textContent = total
            ? `Mostrando ${p.start + 1}–${p.end} de ${total}${filters.query ? ` para “${filters.query}”` : ''}`
            : 'Sin resultados para los filtros seleccionados';
        $('[data-catalog-clear]')!.hidden =
            !filters.query && !filters.category && !filters.region && !filters.spice;

        // Grid y paginación
        list.hidden = total === 0;
        $('[data-recipe-empty]')!.hidden = total > 0;
        $('[data-pagination]')!.hidden = p.totalPages <= 1;
        $<HTMLButtonElement>('[data-page-prev]')!.disabled = page === 1;
        $<HTMLButtonElement>('[data-page-next]')!.disabled = page === p.totalPages;
        $$('[data-page]').forEach((btn) => {
            const n = Number(btn.dataset.page);
            btn.parentElement!.hidden = n > p.totalPages;
            if (n === page) btn.setAttribute('aria-current', 'page');
            else btn.removeAttribute('aria-current');
        });
    }

    function setFilter(change: Partial<Filters>) {
        filters = { ...filters, ...change };
        page = 1; // un cambio de filtro siempre vuelve a la primera página
        render();
    }

    function goToPage(n: number) {
        page = n;
        render();
        list.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const chip = target?.closest<HTMLElement>('[data-filter-group]');
        const pageBtn = target?.closest<HTMLElement>('[data-page]');

        if (chip) setFilter({ [chip.dataset.filterGroup!]: chip.dataset.filter ?? '' });
        else if (pageBtn) goToPage(Number(pageBtn.dataset.page));
        else if (target?.closest('[data-page-prev]')) goToPage(page - 1);
        else if (target?.closest('[data-page-next]')) goToPage(page + 1);
        else if (target?.closest('[data-catalog-clear]')) {
            $$<HTMLInputElement>('[data-search-input]').forEach((input) => (input.value = ''));
            history.replaceState(null, '', location.pathname); // quita ?q= de la URL
            setFilter({ ...DEFAULT_FILTERS, sort: filters.sort });
        }
    });

    $<HTMLSelectElement>('[data-catalog-sort]')!.addEventListener('change', (event) => {
        setFilter({ sort: (event.target as HTMLSelectElement).value as Filters['sort'] });
    });

    render();
}
