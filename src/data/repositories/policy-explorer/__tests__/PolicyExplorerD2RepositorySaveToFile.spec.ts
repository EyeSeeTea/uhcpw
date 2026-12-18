import { PolicyExplorer, PolicyExplorerCellType } from "../../../../domain/entities/policy-explorer/PolicyExplorer";
import { PolicyExplorerSelectableCategory } from "../../../../domain/entities/policy-explorer/PolicyExplorerCategory";
import { getD2APiFromInstance } from "../../../../utils/d2-api";
import { Instance } from "../../../entities/Instance";
import { Tab } from "../../../export/exportToCSV";
import { PolicyExplorerD2Repository } from "../PolicyExplorerD2Repository";

const mockExportToCSVWithStyles = jest.fn<void, [Tab[], string]>();

jest.mock("../../../export/exportToCSV", () => ({
    exportToCSVWithStyles: (tabs: Tab[], fileName: string) => mockExportToCSVWithStyles(tabs, fileName),
}));

const repository = new PolicyExplorerD2Repository(getD2APiFromInstance(new Instance({ url: "/" })));

const CATEGORIES_IN_MENU_ORDER = [
    givenACategory("uG2PbDfOc0w", "Population coverage"),
    givenACategory("u800TAhsIBY", "User charges by type of care: General population"),
    givenACategory("nJUlPdhy2FE", "User charges by type of care: Children"),
    givenACategory("NxfgSxtiVwe", "Coverage policy for children"),
    givenACategory("u800TAhsIBY_Cat", "User charges (co-payments) by type of care (chart)"),
];

describe("Policy explorer spreadsheet", () => {
    it("should have the tabs in the order of the menu, between the general information and the references", async () => {
        const selectedCategoriesIds = CATEGORIES_IN_MENU_ORDER.map(({ id }) => id).reverse();

        await repository.saveToFile(CATEGORIES_IN_MENU_ORDER, givenTables(selectedCategoriesIds)).runAsync();

        const [tabs] = mockExportToCSVWithStyles.mock.calls[0] ?? [];

        expect(tabs?.map(({ name }) => name)).toEqual([
            "General information",
            "Population coverage",
            "User charges by care - General",
            "User charges by care - Children",
            "Coverage policy for children",
            "User charges by care (chart)",
            "References",
        ]);
    });
});

function givenACategory(id: string, name: string): PolicyExplorerSelectableCategory {
    return { id, name, subcategories: [], description: "", type: "selectable" };
}

function givenTables(categoriesIds: string[]): PolicyExplorer {
    return {
        tables: Object.fromEntries(
            categoriesIds.map(id => [id, [[{ type: PolicyExplorerCellType.HEADER, value: "Country" }]]])
        ),
        generalInfo: [],
        references: [],
    };
}
