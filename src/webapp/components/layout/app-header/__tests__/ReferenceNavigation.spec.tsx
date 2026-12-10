import "@testing-library/jest-dom";
import { fireEvent, screen, within } from "@testing-library/react";
import { customRenderWithRouterMatch } from "../../../../../utils/tests-ui";
import { AppFooter } from "../../app-footer/AppFooter";
import { AppHeader } from "../AppHeader";

const mockIsSmallScreen = jest.fn<boolean, []>();

jest.mock("../../../../common/hooks/screen/useIsSmallScreen", () => ({
    ...jest.requireActual("../../../../common/hooks/screen/useIsSmallScreen"),
    useIsSmallScreen: () => mockIsSmallScreen(),
}));

describe("SPA reference navigation", () => {
    it("keeps the top links available when the header uses the hamburger menu above the mobile footer breakpoint", () => {
        renderNavigation(false);
        const header = within(screen.getByRole("banner"));

        expect(header.getByRole("button")).toHaveAttribute("aria-haspopup", "true");
        expect(header.getAllByRole("link").map(link => link.textContent)).toEqual([
            "Abbreviations",
            "Glossary",
            "Methods",
        ]);
        expect(header.getByRole("link", { name: "Methods" })).toHaveAttribute(
            "href",
            expect.stringMatching(/\/methods$/)
        );
    });

    it("moves the links to the mobile footer and omits Methods from the hamburger menu", async () => {
        renderNavigation(true);
        const header = within(screen.getByRole("banner"));

        expect(header.queryByRole("link", { name: "Methods" })).toBeNull();
        fireEvent.click(header.getByRole("button"));
        const menu = within(screen.getByRole("menu"));
        expect(menu.getByRole("menuitem", { name: "Resources" })).toBeInTheDocument();
        expect(menu.queryByRole("menuitem", { name: "Methods" })).toBeNull();
        fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

        const summary = await screen.findByRole("button", { name: "Abbreviations, glossary & methods" });
        fireEvent.click(summary);
        const accordion = screen.getByRole("region", { name: "Abbreviations, glossary & methods" });
        expect(
            within(accordion)
                .getAllByRole("link")
                .map(link => link.textContent)
        ).toEqual(["Abbreviations", "Glossary", "Methods"]);
        expect(within(accordion).getByRole("link", { name: "Methods" })).toHaveAttribute(
            "href",
            expect.stringMatching(/\/methods$/)
        );
    });
});

function renderNavigation(isSmallScreen: boolean) {
    mockIsSmallScreen.mockReturnValue(isSmallScreen);
    return customRenderWithRouterMatch(
        <>
            <AppHeader />
            <AppFooter />
        </>,
        { path: "/indicator-explorer", route: "/indicator-explorer" }
    );
}
