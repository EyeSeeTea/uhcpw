import type { Abbreviations, GlossaryEntries } from "@shared/domain/entities/ReferenceTerms";

export type GlossaryListEntry = Readonly<{ id: string; term: string; definition: string; initial: string }>;

export function glossaryInitial(term: string): string {
    return term
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .charAt(0)
        .toUpperCase();
}

export function referenceId(value: string): string {
    return (
        value
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "entry"
    );
}

export function uniqueReferenceIds(values: readonly string[], prefix = "entry"): ReadonlyArray<string> {
    const used = new Set<string>();
    const nextSuffix = new Map<string, number>();

    return values.map(value => {
        const base = `${prefix}-${referenceId(value)}`;
        let suffix = nextSuffix.get(base) ?? 1;
        let id = suffix === 1 ? base : `${base}-${suffix}`;
        while (used.has(id)) {
            suffix += 1;
            id = `${base}-${suffix}`;
        }
        used.add(id);
        nextSuffix.set(base, suffix + 1);
        return id;
    });
}

export function buildGlossaryEntries(entries: GlossaryEntries): ReadonlyArray<GlossaryListEntry> {
    const sortedEntries = [...entries].sort((a, b) => a.term.localeCompare(b.term));
    const ids = uniqueReferenceIds(sortedEntries.map(entry => entry.term));

    return sortedEntries.map((entry, index) => ({
        id: ids[index],
        term: entry.term,
        definition: startWithUpperCase(entry.definition),
        initial: glossaryInitial(entry.term),
    }));
}

function startWithUpperCase(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

// Relative desktop column widths by category code: General has the longest meanings and Languages the shortest
const abbreviationColumnWeights: Record<string, number> = { GENERAL: 1.5, LANGUAGE: 0.5 };

export function abbreviationColumnTemplate(categoryCodes: string[], columnCount: number): string {
    return Array.from({ length: columnCount }, (_, index) => {
        const code = categoryCodes[index];
        const weight = (code && abbreviationColumnWeights[code]) ?? 1;
        return `minmax(0, ${weight}fr)`;
    }).join(" ");
}

export function buildAbbreviationGroups({ entries, categories }: Abbreviations) {
    const grouped = categories
        .map(category => ({
            ...category,
            entries: entries
                .filter(entry => entry.category === category.code)
                .sort((a, b) => a.abbreviation.localeCompare(b.abbreviation)),
        }))
        .filter(group => group.entries.length > 0);
    const categoryIds = uniqueReferenceIds(
        grouped.map(group => group.name),
        "category"
    );
    const orderedEntries = grouped.flatMap(group => group.entries);
    const entryIds = uniqueReferenceIds(orderedEntries.map(entry => entry.abbreviation));
    const entriesWithIds = orderedEntries.map((entry, index) => ({ ...entry, id: entryIds[index] }));

    return grouped.map((group, index) => ({
        ...group,
        id: categoryIds[index],
        entries: entriesWithIds.filter(entry => entry.category === group.code),
    }));
}
