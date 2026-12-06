import { searchUrl } from "../data/routes";
import { SEARCH_PARAM } from "../utils/search";

function bindSearchForm(form: HTMLFormElement): void {
    if (form.dataset.searchBound) return;
    const input = form.querySelector<HTMLInputElement>("[data-search-input]");
    if (!input) return;
    form.dataset.searchBound = "true";

    const current = new URLSearchParams(window.location.search).get(SEARCH_PARAM);
    if (current && !input.value) input.value = current.trim();

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const term = input.value.trim().replace(/\s+/g, " ");

        // Consulta vacía y conserva la página actual
        if (!term) {
            input.value = "";
            input.focus();
            return;
        }

        window.location.assign(searchUrl(term));
    });
}

export function bindSearchForms(root: ParentNode = document): void {
    root.querySelectorAll<HTMLFormElement>("[data-search-form]").forEach(bindSearchForm);
}