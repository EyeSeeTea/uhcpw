const normalize = (value: string) =>
    value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

type PageKind = "glossary" | "abbreviations";

export function initReferencePage(kind: PageKind): void {
    const root = document.querySelector<HTMLElement>(`[data-reference-page="${kind}"]`);
    const query = root?.querySelector<HTMLInputElement>("#reference-query");
    if (!root || !query) return;

    root.querySelectorAll<HTMLElement>(".reference-controls, .reference-alphabet, [data-expand]").forEach(
        element => {
            element.hidden = false;
        }
    );
    const clearFilters = setupFilters(root, query);
    setupDefinitions(root);
    setupFragmentNavigation(root, clearFilters);
    if (kind === "abbreviations") setupAbbreviationFocus(root);
}

function setupAbbreviationFocus(root: HTMLElement): void {
    root.addEventListener("focusin", event => {
        const link = event.target;
        if (!(link instanceof HTMLAnchorElement) || !link.closest("[data-entry]")) return;

        const heading = link.closest("[data-group]")?.querySelector("h2");
        if (!heading) return;

        const headingBounds = heading.getBoundingClientRect();
        const linkBounds = link.getBoundingClientRect();
        const focusGap = 8;
        if (linkBounds.top < headingBounds.bottom + focusGap && linkBounds.bottom > headingBounds.top) {
            window.scrollBy(0, linkBounds.top - headingBounds.bottom - focusGap);
        }
    });
}

function setupFilters(root: HTMLElement, query: HTMLInputElement): () => void {
    const entries = [...root.querySelectorAll<HTMLElement>("[data-entry]")];
    const groups = [...root.querySelectorAll<HTMLElement>("[data-group]")];
    const letters = [...root.querySelectorAll<HTMLButtonElement>("[data-letter]")];
    const letterSelect = root.querySelector<HTMLSelectElement>("[data-letter-select]");
    const empty = root.querySelector<HTMLElement>("[data-empty]");
    const filterStatus = root.querySelector<HTMLElement>("[data-filter-status]");
    let letter = "All";

    const filter = () => {
        const search = normalize(query.value.trim());
        entries.forEach(entry => {
            entry.hidden =
                !normalize(entry.dataset.search ?? "").includes(search) ||
                (letter !== "All" && entry.dataset.initial !== letter);
        });
        groups.forEach(group => {
            const groupEmpty = group.querySelector<HTMLElement>("[data-group-empty]");
            if (groupEmpty) groupEmpty.hidden = Boolean(group.querySelector("[data-entry]:not([hidden])"));
        });
        if (letterSelect) letterSelect.value = letter;
        const noMatches = entries.length > 0 && entries.every(entry => entry.hidden);
        if (empty) empty.hidden = !noMatches;
        if (filterStatus) {
            const message = noMatches ? "No abbreviations found." : "";
            if (filterStatus.textContent !== message) filterStatus.textContent = message;
        }
        letters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.letter === letter)));
    };
    const clearFilters = () => {
        query.value = "";
        letter = "All";
        filter();
    };

    const selectLetter = (initial: string) => {
        letter = initial;
        filter();
    };

    query.addEventListener("input", filter);
    letters.forEach(button => button.addEventListener("click", () => selectLetter(button.dataset.letter ?? "All")));
    letterSelect?.addEventListener("change", () => selectLetter(letterSelect.value));
    filter();
    return clearFilters;
}

function setupDefinitions(root: HTMLElement): void {
    const expand = root.querySelector<HTMLButtonElement>("[data-expand]");
    const expandText = expand?.querySelector("[data-expand-text]");
    const details = [...root.querySelectorAll<HTMLDetailsElement>("[data-entry] details")];
    const updateExpandLabel = () => {
        if (expand && expandText) {
            expandText.textContent = details.every(item => item.open)
                ? expand.dataset.collapseLabel ?? "Collapse"
                : expand.dataset.expandLabel ?? "Expand";
        }
    };
    details.forEach(item => {
        const title = item.closest("[data-entry]")?.querySelector<HTMLButtonElement>("[data-definition-toggle]");
        if (title) {
            title.disabled = false;
            title.addEventListener("click", () => {
                item.open = !item.open;
            });
        }
        item.addEventListener("toggle", () => {
            title?.setAttribute("aria-expanded", String(item.open));
            updateExpandLabel();
        });
    });
    expand?.addEventListener("click", () => {
        const shouldOpen = details.some(item => !item.open);
        details.forEach(item => {
            item.open = shouldOpen;
        });
        updateExpandLabel();
    });
}

function setupFragmentNavigation(root: HTMLElement, clearFilters: () => void): void {
    const revealHash = () => {
        let id: string;
        try {
            id = decodeURIComponent(window.location.hash.slice(1));
        } catch {
            return;
        }
        const target = document.getElementById(id);
        if (!id || !target || !root.contains(target)) return;
        if (target.closest("[hidden]")) clearFilters();
        const details = target.querySelector<HTMLDetailsElement>("details");
        if (details) details.open = true;
        target.scrollIntoView();
    };
    window.addEventListener("hashchange", revealHash);
    root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const target = document.getElementById(link.hash.slice(1));
            if (target && root.contains(target) && link.hash === window.location.hash) {
                event.preventDefault();
                revealHash();
            }
        });
    });
    revealHash();
}
