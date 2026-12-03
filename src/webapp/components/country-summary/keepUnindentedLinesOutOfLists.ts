import { hasText, splitLines } from "./countBlankLinesBefore";

export type SummaryMarkdown = Readonly<{
    markdown: string;
    /** For each line of the markdown, starting at 1, the number of the line it comes from in the text. */
    textLineNumbers: ReadonlyArray<number>;
}>;

type SourceLine = Readonly<{ text: string; textLineNumber: number }>;

const listItemLine = /^\s*([-*+]|\d+[.)])\s/;
const indentedLine = /^\s/;

/**
 * Markdown joins a line without indentation to the bullet point right above it.
 * In the summary every line is its own line, so a blank line is added before it to end the list.
 * That blank line was not written in the text, so it must not count as one when adding spacing.
 */
export function keepUnindentedLinesOutOfLists(text: string): SummaryMarkdown {
    const lines = splitLines(text);
    const sourceLines = lines.flatMap((line, index): ReadonlyArray<SourceLine> => {
        const sourceLine: SourceLine = { text: line, textLineNumber: index + 1 };
        return endsListAbove(lines, index) ? [{ ...sourceLine, text: "" }, sourceLine] : [sourceLine];
    });

    return {
        markdown: sourceLines.map(line => line.text).join("\n"),
        textLineNumbers: sourceLines.map(line => line.textLineNumber),
    };
}

function endsListAbove(lines: ReadonlyArray<string>, index: number): boolean {
    const line = lines[index] ?? "";
    const lineAbove = lines[index - 1] ?? "";
    const isUnindentedText = hasText(line) && !indentedLine.test(line) && !listItemLine.test(line);

    return isUnindentedText && hasText(lineAbove) && isInList(lines, index - 1);
}

/** A list goes on through its bullet points and through the indented or blank lines below them. */
function isInList(lines: ReadonlyArray<string>, index: number): boolean {
    const line = lines[index];
    if (line === undefined) return false;
    if (listItemLine.test(line)) return true;

    return (!hasText(line) || indentedLine.test(line)) && isInList(lines, index - 1);
}
