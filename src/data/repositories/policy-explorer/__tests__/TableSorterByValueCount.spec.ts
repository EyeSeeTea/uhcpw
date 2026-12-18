import { PolicyExplorerCell, PolicyExplorerCellType } from "../../../../domain/entities/policy-explorer/PolicyExplorer";
import { CATEGORY_BY_TYPE_OF_HEALTHCARE } from "../PolicyExplorerCategoryD2Repository";
import { getTableSorter } from "../sorters/TableSorter";

const COLUMNS = ["Country", "Primary care visits", "Medical products", "Inpatient care"];

describe("Table sorter of the user charges comparative chart", () => {
    it("should hide a type of care when no country has data", () => {
        const table = cleanAndSort([
            ["Spain 2027", "yes", "none", "varies"],
            ["Austria 2027", "yes", "none", "yes"],
        ]);

        expect(table).toEqual([
            ["Country", "Primary care visits", "Inpatient care"],
            ["Spain 2027", "yes", "varies"],
            ["Austria 2027", "yes", "yes"],
        ]);
    });

    it("should keep a type of care when at least one country has data", () => {
        const table = cleanAndSort([
            ["Spain 2027", "yes", "none", "yes"],
            ["Austria 2026", "yes", "yes", "yes"],
        ]);

        expect(table[0]).toEqual(COLUMNS);
    });

    it("should keep a type of care without user charges, because it has data", () => {
        const table = cleanAndSort([["Spain 2026", "yes", "no", "yes"]]);

        expect(table).toEqual([COLUMNS, ["Spain 2026", "yes", "no", "yes"]]);
    });

    it("should keep all the types of care when there are no countries", () => {
        expect(cleanAndSort([])).toEqual([COLUMNS]);
    });
});

function cleanAndSort(rows: string[][]): string[][] {
    const columns = COLUMNS.map((value): PolicyExplorerCell => ({ type: PolicyExplorerCellType.HEADER, value }));
    const cells = rows.map(row =>
        row.map((value): PolicyExplorerCell => ({ type: PolicyExplorerCellType.DATA, value }))
    );

    return getTableSorter(CATEGORY_BY_TYPE_OF_HEALTHCARE.USER_CHARGES_APPLY)
        .cleanAndSort(columns, cells)
        .map(row => row.map(({ value }) => value));
}
