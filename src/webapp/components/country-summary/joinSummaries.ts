import { hasText } from "./countBlankLinesBefore";

/**
 * Joins the general summary and the summary written for the page as if they were one text, so between them
 * there is only the space of a line break. Blank lines at the end of the first text or at the start of the second are kept.
 */
export function joinSummaries(generalSummary: string, pageSummary: string): string {
    return [generalSummary, pageSummary].filter(hasText).join("\n");
}
