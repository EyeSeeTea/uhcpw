import { joinSummaries } from "../joinSummaries";

describe("joinSummaries", () => {
    it("joins both texts with a line break and no blank line", () => {
        expect(joinSummaries("General summary", "Page summary")).toBe("General summary\nPage summary");
    });

    it("keeps the blank lines at the end of the general summary", () => {
        expect(joinSummaries("General summary\n", "Page summary")).toBe("General summary\n\nPage summary");
    });

    it("keeps the blank lines at the start of the page summary", () => {
        expect(joinSummaries("General summary", "\n\nPage summary")).toBe("General summary\n\n\nPage summary");
    });

    it("returns only the general summary when the page summary has no text", () => {
        expect(joinSummaries("General summary", " \n ")).toBe("General summary");
    });

    it("returns only the page summary when the general summary has no text", () => {
        expect(joinSummaries("", "Page summary")).toBe("Page summary");
    });
});
