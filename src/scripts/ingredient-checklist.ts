/**
 * Checklist de ingredientes del detalle de la receta (ECP-16
 * Sincroniza el estado de los ingredientes con `localStorage` para que se mantenga entre recargas de página). 
*/

/**Almacena las claves del checklist en `localStorage` */
export const CHECKLIST_KEY_PREFIX = 'ecp:checklist:';

/**Llave de almacenamiento para un slug específico */
const keyFor = (slug: string): string => `${CHECKLIST_KEY_PREFIX}${slug}`;

/**
 * Obtiene el objeto `localStorage` si está disponible, o `null` si no lo está (por ejemplo, en modo privado o en un entorno sin `window`).
 */
function getStorage(): Storage | null {
    try {
        return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
    } catch {
        return null;
    }
}

/**
 * 
 * @param recupera la lista de IDs de ingredientes marcados
 * @returns Devuelve un arreglo sin duplicados (o vacío si no hay datos o si `localStorage` no está disponible)
 */
export function readChecked(slug: string): string[] {
    const storage = getStorage();
    if (!storage) return [];
    try {
        const parsed: unknown = JSON.parse(storage.getItem(keyFor(slug)) ?? '[]');
        if (!Array.isArray(parsed)) return [];
        return [...new Set(parsed.filter((id): id is string => typeof id === 'string'))];
    } catch {
        return [];
    }
}

/**
 * 
 * @param Guarda la lista de IDs de ingredientes marcados en `localStorage` (o la elimina si el arreglo está vacío) 
 * @param slug El identificador único de la receta 
 * @returns Devuelve `void`. Si `localStorage` no está disponible, no hace nada.
 */
function writeChecked(slug: string, ids: string[]): void {
    const storage = getStorage();
    if (!storage) return;
    try {
        if (ids.length === 0) storage.removeItem(keyFor(slug));
        else storage.setItem(keyFor(slug), JSON.stringify(ids));
    } catch {
        // Cuota llena o modo privado: el checklist sigue funcionando sin persistir.
    }
}

/** Activa el checklist dentro de un contenedor `[data-ingredient-checklist]`. */
export function initIngredientChecklist(root: HTMLElement): void {
    const slug = root.dataset.recipeSlug;
    if (!slug || root.dataset.checklistReady === 'true') return;
    root.dataset.checklistReady = 'true';

    const boxes = () => root.querySelectorAll<HTMLInputElement>('input[data-ingredient-id]');
    const counter = root.querySelector<HTMLElement>('[data-checklist-progress]');

    const render = () => {
        const all = [...boxes()];
        const done = all.filter((box) => box.checked).length;
        if (counter) counter.textContent = `${done} de ${all.length} listos`;
    };

    const saved = new Set(readChecked(slug));
    boxes().forEach((box) => {
        box.checked = saved.has(box.dataset.ingredientId ?? '');
    });
    render();

    // Delegación acotada al contenedor: no escucha en `document`.
    root.addEventListener('change', (event) => {
        if (!(event.target instanceof HTMLInputElement) || !event.target.dataset.ingredientId) return;
        const checked = [...boxes()]
            .filter((box) => box.checked)
            .map((box) => box.dataset.ingredientId as string);
        writeChecked(slug, checked);
        render();
    });
}