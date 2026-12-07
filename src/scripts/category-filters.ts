//  cuales elementos tienen la etiqueta? "" devuelve todos
export function filterByTag<T extends { filterTags: readonly string[] }>(items: T[], tag: string): T[] {
    return tag ? items.filter((item) => item.filterTags.includes(tag)) : items;
}

export function initCategoryFilters(): void {
    const found = document.querySelector<HTMLElement>('[data-category-list]');
    if (!found) return;
    const list: HTMLElement = found;

    const chips = [...document.querySelectorAll<HTMLElement>('[data-filter-group="category-tag"]')];
    const count = document.querySelector<HTMLElement>('[data-category-count]');
    const empty = document.querySelector<HTMLElement>('[data-category-empty]');

    const items = [...list.querySelectorAll<HTMLElement>('[data-category-item]')].map((element) => ({
        element,
        filterTags: (element.querySelector<HTMLElement>('[data-category-card]')?.dataset.tags ?? '').split(' '),
    }));

    function render(tag: string) {
        const visible = filterByTag(items, tag);

        items.forEach((item) => (item.element.hidden = !visible.includes(item)));
        chips.forEach((chip) => chip.setAttribute('aria-pressed', String((chip.dataset.filter ?? '') === tag)));

        const n = visible.length;
        if (count) count.textContent = `${n} ${n === 1 ? 'categoría' : 'categorías'}`;
        list.hidden = n === 0;
        if (empty) empty.hidden = n > 0;
    }

    // Los chips son <button>
    document.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const chip = target?.closest<HTMLElement>('[data-filter-group="category-tag"]');

        if (chip) render(chip.dataset.filter ?? '');
        else if (target?.closest('[data-category-reset]')) {
            render('');
            chips[0]?.focus(); // devuelve el foco al chip "Todas"
        }
    });
}
