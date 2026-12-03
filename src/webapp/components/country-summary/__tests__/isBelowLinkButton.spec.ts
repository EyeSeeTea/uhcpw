import { isBelowLinkButton } from "../isBelowLinkButton";

const linkButton = "[Financial protection report](https://apps.who.int/iris/handle/10665/347403)";

describe("isBelowLinkButton", () => {
    it("returns true for a line right below a link button", () => {
        expect(isBelowLinkButton([linkButton, linkButton], 2)).toBe(true);
    });

    it("returns true when there are blank lines between the line and the link button", () => {
        expect(isBelowLinkButton([linkButton, "", "", linkButton], 4)).toBe(true);
    });

    it("returns false for a line below text", () => {
        expect(isBelowLinkButton([linkButton, "* Dental care: 4.6% of people", linkButton], 3)).toBe(false);
    });

    it("returns false for a line below text that contains a link", () => {
        expect(isBelowLinkButton([`See the ${linkButton}`, linkButton], 2)).toBe(false);
    });

    it("returns false for the first line", () => {
        expect(isBelowLinkButton([linkButton], 1)).toBe(false);
    });
});
