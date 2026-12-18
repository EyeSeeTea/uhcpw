import { DataValueSetsDataValue } from "@eyeseetea/d2-api/api";
import { PolicyExplorerSelectableCategory } from "../../../../domain/entities/policy-explorer/PolicyExplorerCategory";
import { TableBuilderDefault } from "../builders/TableBuilderDefault";

const CATEGORY_ID = "mCMVwmnGWJF";
const VARIATION = { id: "OSWuAIBIg1A", name: "Variation in user charges across the country" };
const INSTITUTIONS = { id: "lZg59TLmgoz", name: "Institutions responsible for defining user charges" };
const COUNTRY = "Spain";
const PERIOD = "2026";

describe("TableBuilderDefault", () => {
    describe("when the data values come in a different order than the subcategories", () => {
        const dataValues = [
            givenADataValue(INSTITUTIONS.id, "Institutions value"),
            givenADataValue(VARIATION.id, "Variation value"),
        ];

        it("should build the columns in the order of the subcategories", () => {
            const columns = new TableBuilderDefault().buildColumns(givenTableParams([VARIATION.id, INSTITUTIONS.id]));

            expect(columns.map(column => column.value)).toEqual(["Country", "Year", VARIATION.name, INSTITUTIONS.name]);
        });

        it("should place each value under its own column", () => {
            const rows = buildRows([VARIATION.id, INSTITUTIONS.id], dataValues);

            expect(rows).toEqual([[COUNTRY, PERIOD, "Variation value", "Institutions value"]]);
        });

        it("should include only the values of the selected subcategories", () => {
            const rows = buildRows([INSTITUTIONS.id], dataValues);

            expect(rows).toEqual([[COUNTRY, PERIOD, "Institutions value"]]);
        });
    });

    describe("when no selected subcategory has a value", () => {
        it("should not add a row", () => {
            expect(buildRows([VARIATION.id, INSTITUTIONS.id], [])).toEqual([]);
        });
    });
});

function buildRows(subcategoriesIds: string[], dataValuesByGroup: DataValueSetsDataValue[]): string[][] {
    return new TableBuilderDefault()
        .buildRows({
            ...givenTableParams(subcategoriesIds),
            currentRowsInTable: [],
            dataValuesByGroup,
            orgUnitName: COUNTRY,
            period: PERIOD,
            references: "",
        })
        .map(row => row.map(cell => cell.value));
}

function givenTableParams(policyExplorerSubcategoriesIds: string[]) {
    const category: PolicyExplorerSelectableCategory = {
        type: "selectable",
        id: CATEGORY_ID,
        name: "User charges (co-payments)",
        description: "",
        subcategories: [VARIATION, INSTITUTIONS],
    };

    return { policyExplorerCategoryId: CATEGORY_ID, policyExplorerSubcategoriesIds, programCategories: [category] };
}

function givenADataValue(dataElement: string, value: string): DataValueSetsDataValue {
    return {
        dataElement,
        value,
        period: PERIOD,
        orgUnit: "DVnpk4xiXGJ",
        categoryOptionCombo: "Xr12mI7VPn3",
        attributeOptionCombo: "Xr12mI7VPn3",
        storedBy: "",
        created: "",
        lastUpdated: "",
        comment: "",
        followup: false,
    };
}
