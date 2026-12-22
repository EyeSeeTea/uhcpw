import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import { initReferencePage } from "../reference-terms-client";

describe("reference pages", () => {
    beforeEach(() => {
        window.history.replaceState({}, "", "/");
        document.body.innerHTML = `<div data-reference-page="glossary">
            <div class="reference-controls" hidden><input id="reference-query"></div>
            <nav class="reference-alphabet" hidden><select data-letter-select><option value="All">All</option><option value="C">C</option></select><button data-letter="All">All</button><button data-letter="C">C</button></nav>
            <button data-expand data-expand-label="Show definitions" data-collapse-label="Hide definitions" hidden><span data-expand-text>Show definitions</span></button>
            <article data-entry data-search="Café Definition" data-initial="C" id="cafe"><h2><button type="button" data-definition-toggle aria-expanded="false" disabled>Café</button></h2><details><summary>Café Definition preview…</summary>Definition</details></article>
            <article data-entry data-search="Access Care" data-initial="A">Access<details><summary>Access Care preview…</summary>Care</details></article>
            <p data-empty hidden>Nothing found</p></div>`;
    });

    it("filters by definition and initial, clears filters, and expands definitions", async () => {
        initReferencePage("glossary");
        const input = document.querySelector<HTMLInputElement>("input")!;
        const entries = [...document.querySelectorAll<HTMLElement>("[data-entry]")];
        input.value = "cafe";
        input.dispatchEvent(new Event("input"));
        expect(entries.map(entry => entry.hidden)).toEqual([false, true]);
        document.querySelector<HTMLButtonElement>('[data-letter="C"]')!.click();
        input.value = "care";
        input.dispatchEvent(new Event("input"));
        expect(document.querySelector<HTMLElement>("[data-empty]")!.hidden).toBe(false);
        input.value = "";
        input.dispatchEvent(new Event("input"));
        screen.getByRole("button", { name: "All" }).click();
        expect(entries.map(entry => entry.hidden)).toEqual([false, false]);
        const select = document.querySelector<HTMLSelectElement>("[data-letter-select]")!;
        select.value = "C";
        select.dispatchEvent(new Event("change"));
        expect(entries.map(entry => entry.hidden)).toEqual([false, true]);
        select.value = "All";
        select.dispatchEvent(new Event("change"));
        const expand = screen.getByRole("button", { name: "Show definitions" });
        expect([...document.querySelectorAll<HTMLDetailsElement>("details")].every(item => !item.open)).toBe(true);
        expand.click();
        expect([...document.querySelectorAll<HTMLDetailsElement>("details")].every(item => item.open)).toBe(true);
        expect(expand.textContent).toBe("Hide definitions");
        expand.click();
        expect([...document.querySelectorAll<HTMLDetailsElement>("details")].every(item => !item.open)).toBe(true);
        expect(expand.textContent).toBe("Show definitions");

        const title = within(screen.getByRole("heading", { name: "Café" })).getByRole("button", { name: "Café" });
        title.click();
        await waitFor(() => expect(title.getAttribute("aria-expanded")).toBe("true"));
        title.click();
        await waitFor(() => expect(title.getAttribute("aria-expanded")).toBe("false"));
    });

    it("expands definitions that become expandable after bulk expand", () => {
        const entry = document.getElementById("cafe")!;
        const definition = entry.querySelector<HTMLDetailsElement>("details")!;
        entry.setAttribute("data-preview-fits", "");
        initReferencePage("glossary");

        screen.getByRole("button", { name: "Show definitions" }).click();
        entry.removeAttribute("data-preview-fits");

        expect(definition.open).toBe(true);
        expect(screen.getByRole("button", { name: "Hide definitions" })).toBeVisible();
    });

    it("keeps definitions collapsed when they become expandable again after bulk collapse", () => {
        initReferencePage("glossary");
        const entry = document.getElementById("cafe")!;
        const definition = entry.querySelector<HTMLDetailsElement>("details")!;

        screen.getByRole("button", { name: "Show definitions" }).click();
        expect(definition.open).toBe(true);

        // Simulate the layout switching to a full definition at a wider width.
        entry.setAttribute("data-preview-fits", "");
        screen.getByRole("button", { name: "Hide definitions" }).click();
        entry.removeAttribute("data-preview-fits");

        expect(definition.open).toBe(false);
        expect(screen.getByRole("button", { name: "Show definitions" })).toBeVisible();
    });

    it("reveals a linked definition", () => {
        const scroll = vi.fn();
        document.getElementById("cafe")!.scrollIntoView = scroll;
        window.history.replaceState({}, "", "/#cafe");
        initReferencePage("glossary");
        expect(document.querySelector<HTMLDetailsElement>("details")!.open).toBe(true);
        expect(scroll).toHaveBeenCalled();
    });

    it("keeps abbreviation categories visible when search or initial filters hide their entries", () => {
        document.body.innerHTML = `<div data-reference-page="abbreviations"><div class="reference-controls" hidden><input id="reference-query"></div>
            <nav class="reference-alphabet" hidden><button data-letter="All">All</button><button data-letter="F">F</button><button data-letter="W">W</button></nav>
            <section data-group id="general"><p data-group-empty hidden>No matches</p><div data-entry data-initial="W" data-search="WHO World Health Organization">WHO World Health Organization</div><div data-entry data-initial="W" data-search="WB World Bank">WB World Bank</div></section>
            <section data-group id="language"><p data-group-empty hidden>No matches</p><div data-entry data-initial="F" data-search="FR French">FR French</div></section><p data-filter-status role="status"></p></div>`;
        initReferencePage("abbreviations");
        const input = document.querySelector<HTMLInputElement>("input")!;
        input.value = "french";
        input.dispatchEvent(new Event("input"));
        const groups = [...document.querySelectorAll<HTMLElement>("[data-group]")];
        const emptyCategories = () => groups.map(group => !group.querySelector<HTMLElement>("[data-group-empty]")!.hidden);
        const groupRows = () => groups.map(group => group.style.getPropertyValue("--abbreviation-group-rows"));
        expect(groups.map(group => group.hidden)).toEqual([false, false]);
        expect(emptyCategories()).toEqual([true, false]);
        expect(groupRows()).toEqual(["2", "2"]);
        document.querySelector<HTMLButtonElement>('[data-letter="W"]')!.click();
        expect(emptyCategories()).toEqual([true, true]);
        expect(screen.getByRole("status").textContent).toBe("No abbreviations found.");
        document.querySelector<HTMLButtonElement>('[data-letter="F"]')!.click();
        expect(screen.getByRole("status").textContent).toBe("");
        input.value = "";
        input.dispatchEvent(new Event("input"));
        screen.getByRole("button", { name: "All" }).click();
        expect(emptyCategories()).toEqual([false, false]);
        expect(groupRows()).toEqual(["3", "2"]);
    });

    it("scrolls a focused abbreviation clear of its sticky heading only when needed", () => {
        document.body.innerHTML = `<div data-reference-page="abbreviations"><input id="reference-query">
            <section data-group><h2>General</h2><div data-entry><a href="#entry-who">WHO</a></div>
            <div data-entry><a href="#entry-un">UN</a></div></section></div>`;
        const heading = screen.getByRole("heading", { name: "General" });
        const coveredLink = screen.getByRole("link", { name: "WHO" });
        const visibleLink = screen.getByRole("link", { name: "UN" });
        vi.spyOn(heading, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 300, 33));
        vi.spyOn(coveredLink, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 8, 40, 14));
        vi.spyOn(visibleLink, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 45, 30, 14));
        const scroll = vi.spyOn(window, "scrollBy").mockImplementation(() => {});

        try {
            initReferencePage("abbreviations");
            visibleLink.focus();
            expect(scroll).not.toHaveBeenCalled();
            coveredLink.focus();
            expect(document.activeElement).toBe(coveredLink);
            expect(scroll).toHaveBeenCalledWith(0, -33);
        } finally {
            scroll.mockRestore();
        }
    });

    it("keeps the search for an empty category and clears it for a hidden entry", () => {
        document.body.innerHTML = `<div data-reference-page="abbreviations"><div class="reference-controls" hidden><input id="reference-query"></div>
            <section data-group id="category-general"><p data-group-empty hidden>No matches</p><div id="entry-who" data-entry data-search="WHO World Health Organization"><a href="#entry-who">WHO</a></div></section>
            <section data-group id="category-language"><p data-group-empty hidden>No matches</p><div data-entry data-search="FR French">FR</div></section><p data-filter-status role="status"></p></div>`;
        const general = document.getElementById("category-general")!;
        const entry = document.getElementById("entry-who")!;
        entry.scrollIntoView = vi.fn();
        general.scrollIntoView = vi.fn();
        initReferencePage("abbreviations");
        const input = document.querySelector<HTMLInputElement>("input")!;
        input.value = "french";
        input.dispatchEvent(new Event("input"));
        window.history.replaceState({}, "", "/#category-general");
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        expect(input.value).toBe("french");
        expect(entry.hidden).toBe(true);
        expect(general.scrollIntoView).toHaveBeenCalled();
        window.history.replaceState({}, "", "/#entry-who");
        window.dispatchEvent(new HashChangeEvent("hashchange"));
        expect(input.value).toBe("");
        expect(entry.hidden).toBe(false);
        expect(entry.scrollIntoView).toHaveBeenCalled();
        input.value = "french";
        input.dispatchEvent(new Event("input"));
        within(entry).getByText("WHO").click();
        expect(input.value).toBe("");
        expect(entry.hidden).toBe(false);
    });
});
