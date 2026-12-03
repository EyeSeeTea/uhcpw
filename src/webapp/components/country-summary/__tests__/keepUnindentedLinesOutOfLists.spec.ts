import { keepUnindentedLinesOutOfLists, SummaryMarkdown } from "../keepUnindentedLinesOutOfLists";

const financialHardshipTitle = "**Financial hardship (2020)**";
const unmetNeedTitle = "**Unmet need (2022)**";

function unchanged(lines: ReadonlyArray<string>): SummaryMarkdown {
    return { markdown: lines.join("\n"), textLineNumbers: lines.map((_line, index) => index + 1) };
}

describe("keepUnindentedLinesOutOfLists", () => {
    describe("when a line without indentation is right below a bullet point", () => {
        it("adds a blank line before it that points to the same text line", () => {
            const text = [financialHardshipTitle, "* First", "* Second", unmetNeedTitle, "* Third"].join("\n");

            expect(keepUnindentedLinesOutOfLists(text)).toEqual({
                markdown: [financialHardshipTitle, "* First", "* Second", "", unmetNeedTitle, "* Third"].join("\n"),
                textLineNumbers: [1, 2, 3, 4, 4, 5],
            });
        });

        it("adds it after an indented line that continues the bullet point", () => {
            const text = ["* First", "  continues", unmetNeedTitle].join("\n");

            expect(keepUnindentedLinesOutOfLists(text)).toEqual({
                markdown: ["* First", "  continues", "", unmetNeedTitle].join("\n"),
                textLineNumbers: [1, 2, 3, 3],
            });
        });

        it("adds it after a numbered item", () => {
            const text = ["1. First", unmetNeedTitle].join("\n");

            expect(keepUnindentedLinesOutOfLists(text)).toEqual({
                markdown: ["1. First", "", unmetNeedTitle].join("\n"),
                textLineNumbers: [1, 2, 2],
            });
        });
    });

    describe("when markdown already keeps the line out of the list", () => {
        it("leaves a line after a blank line as it is", () => {
            const lines = ["* First", "", unmetNeedTitle];

            expect(keepUnindentedLinesOutOfLists(lines.join("\n"))).toEqual(unchanged(lines));
        });

        it("leaves a bullet point below another one as it is", () => {
            const lines = [financialHardshipTitle, "* First", "* Second"];

            expect(keepUnindentedLinesOutOfLists(lines.join("\n"))).toEqual(unchanged(lines));
        });

        it("leaves an indented line below a bullet point as it is", () => {
            const lines = ["* First", "  continues"];

            expect(keepUnindentedLinesOutOfLists(lines.join("\n"))).toEqual(unchanged(lines));
        });

        it("leaves a line below a paragraph as it is", () => {
            const lines = [financialHardshipTitle, "Text"];

            expect(keepUnindentedLinesOutOfLists(lines.join("\n"))).toEqual(unchanged(lines));
        });
    });
});
