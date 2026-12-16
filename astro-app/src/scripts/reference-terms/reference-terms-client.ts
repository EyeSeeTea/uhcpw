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
            const visibleCount = group.querySelectorAll("[data-entry]:not([hidden])").length;
            const groupEmpty = group.querySelector<HTMLElement>("[data-group-empty]");
            if (groupEmpty) groupEmpty.hidden = visibleCount > 0;
            group.style.setProperty("--abbreviation-group-rows", String(1 + Math.max(1, visibleCount)));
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
    const expandableDetails = () => details.filter(item => !item.closest("[data-preview-fits]"));
    const updateExpandLabel = () => {
        if (expand && expandText) {
            const expandable = expandableDetails();
            expand.hidden = expandable.length === 0;
            expandText.textContent = expandable.every(item => item.open)
                ? expand.dataset.collapseLabel ?? "Collapse"
                : expand.dataset.expandLabel ?? "Expand";
        }
    };
    setupDefinitionPreviews(details, updateExpandLabel);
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
        const expandable = expandableDetails();
        const shouldOpen = expandable.some(item => !item.open);
        details.forEach(item => {
            item.open = shouldOpen;
        });
        updateExpandLabel();
    });
}

function setupDefinitionPreviews(details: HTMLDetailsElement[], updateExpandLabel: () => void): void {
    if (!details.length || typeof ResizeObserver === "undefined") return;

    const fitPreviews = new Map<Element, (force?: boolean) => void>();
    const observedWidths = new WeakMap<Element, number>();
    const pending = new Set<Element>();
    let resizeTimeout: number | undefined;
    const observer = new ResizeObserver(entries => {
        let resized = false;
        entries.forEach(({ target, contentRect: { width } }) => {
            const previousWidth = observedWidths.get(target);
            if (width === previousWidth) return;
            observedWidths.set(target, width);
            if (!width) {
                pending.delete(target);
            } else if (!previousWidth) {
                fitPreviews.get(target)?.();
            } else {
                pending.add(target);
                resized = true;
            }
        });
        if (!resized) return;

        window.clearTimeout(resizeTimeout);
        resizeTimeout = window.setTimeout(() => {
            pending.forEach(target => fitPreviews.get(target)?.());
            pending.clear();
        }, 100);
    });

    details.forEach(item => {
        const entry = item.closest<HTMLElement>("[data-entry]");
        const staticDefinition = entry?.querySelector<HTMLElement>(".definition-static");
        const summary = item.querySelector("summary");
        const preview = summary?.querySelector<HTMLElement>("[data-preview]");
        if (!entry || !summary || !preview?.dataset.preview) return;

        const characters = Array.from(preview.dataset.preview);
        let previousWidth = 0;
        const fitPreview = (force = false) => {
            // A fractional change in a grid column can move text to the next line.
            const { width } = entry.getBoundingClientRect();
            if (!width) return;
            if (!force && width === previousWidth) return;
            if (staticDefinition) {
                const previouslyFit = entry.hasAttribute("data-preview-fits");
                entry.setAttribute("data-preview-fits", "");
                const maxHeight = 2 * Number.parseFloat(getComputedStyle(staticDefinition).lineHeight);
                const fits = staticDefinition.scrollHeight <= Math.round(maxHeight);
                entry.toggleAttribute("data-preview-fits", fits);
                if (fits !== previouslyFit) updateExpandLabel();
                if (fits) {
                    previousWidth = width;
                    return;
                }
            }
            if (item.open) {
                previousWidth = 0;
                return;
            }
            previousWidth = width;

            summary.setAttribute("data-inline-preview", "");
            const maxHeight = 2 * Number.parseFloat(getComputedStyle(summary).lineHeight);
            const fits = (length: number) => {
                // A word joiner keeps the ellipsis and inline chevron together.
                preview.textContent = characters.slice(0, length).join("").trimEnd() + "…\u2060";
                return summary.scrollHeight <= Math.round(maxHeight);
            };
            if (fits(characters.length)) return;

            let low = 0;
            let high = characters.length - 1;
            while (low < high) {
                const middle = Math.ceil((low + high) / 2);
                if (fits(middle)) low = middle;
                else high = middle - 1;
            }
            fits(low);
        };

        fitPreviews.set(entry, fitPreview);
        observer.observe(entry);
        item.addEventListener("toggle", () => fitPreview());
    });
    void document.fonts?.ready.then(() => fitPreviews.forEach(fitPreview => fitPreview(true)));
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
