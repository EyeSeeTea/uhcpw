import { hasText } from "./countBlankLinesBefore";

const linkButtonLine = /^\s*\[.*\]\(.*\)\s*$/;

/**
 * Checks if the closest text above the given line is a link button, with or without blank lines between them.
 * Line numbers start at 1.
 */
export function isBelowLinkButton(lines: ReadonlyArray<string>, lineNumber: number): boolean {
    const textLinesAbove = lines.slice(0, Math.max(lineNumber - 1, 0)).filter(hasText);

    return linkButtonLine.test(textLinesAbove[textLinesAbove.length - 1] ?? "");
}
