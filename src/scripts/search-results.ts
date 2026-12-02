import { SEARCH_PARAM, matchesQuery, normalizeText } from "../utils/search";

// Filtra el listado de recetas según `?q=` y actualiza estado
export function bindSearchResults(root: ParentNode = document): void {
    const raw = (new URLSearchParams(window.location.search).get(SEARCH_PARAM) ?? "")
        .trim()
        .replace(/\s+/g, " ");

    if (!normalizeText(raw)) return;

    const items = root.querySelectorAll<HTMLElement>("[data-recipe-item]");
    const status = root.querySelector<HTMLElement>("[data-search-status]");
    const empty = root.querySelector<HTMLElement>("[data-search-empty]");
    const list = root.querySelector<HTMLElement>("[data-recipe-list]");

    let visible = 0;
    items.forEach((item) => {
        const match = matchesQuery(item.dataset.searchText ?? "", raw);
        item.hidden = !match;
        if (match) visible++;
    });

    if (status) {
        status.textContent = `${visible} ${visible === 1 ? "resultado" : "resultados"} para “${raw}”`;
        status.hidden = false;
    }
    if (empty) empty.hidden = visible > 0;
    if (list) list.hidden = visible === 0;
}