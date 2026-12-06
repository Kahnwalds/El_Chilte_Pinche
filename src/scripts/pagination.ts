// Actualiza los controles de <Pagination />: Anterior, Siguiente y los numeros
export function updatePagination(page: number, totalPages: number): void {
    const nav = document.querySelector<HTMLElement>('[data-pagination]');
    if (!nav) return;

    nav.hidden = totalPages <= 1;
    nav.querySelector<HTMLButtonElement>('[data-page-prev]')!.disabled = page === 1;
    nav.querySelector<HTMLButtonElement>('[data-page-next]')!.disabled = page === totalPages;
    nav.querySelectorAll<HTMLElement>('[data-page]').forEach((btn) => {
        const n = Number(btn.dataset.page);
        btn.parentElement!.hidden = n > totalPages;
        if (n === page) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
    });
}

/**
 * Traduce un clic en la paginacion a un numero de pagina
 * Devuelve null si el clic no fue en un control de paginacion
 */
export function pageFromClick(target: Element | null, currentPage: number): number | null {
    const pageBtn = target?.closest<HTMLElement>('[data-page]');
    if (pageBtn) return Number(pageBtn.dataset.page);
    if (target?.closest('[data-page-prev]')) return currentPage - 1;
    if (target?.closest('[data-page-next]')) return currentPage + 1;
    return null;
}
