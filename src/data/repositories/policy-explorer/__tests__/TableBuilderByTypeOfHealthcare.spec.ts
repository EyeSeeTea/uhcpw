import { DataValueSetsDataValue } from "@eyeseetea/d2-api/api";
import { getTypesOfHealthCare, TableBuilderByTypeOfHealthcare } from "../builders/TableBuilderByTypeOfHealthcare";

const GENERAL_CATEGORY_ID = "u800TAhsIBY";
const CHILDREN_CATEGORY_ID = "nJUlPdhy2FE";
const GLASSES_FOR_CHILDREN = "Medical products: glasses for children";

describe("TableBuilderByTypeOfHealthcare", () => {
    it("should have the same types for children, except the one used only until 2026", () => {
        const typesWithChildrenVersion = getTypesOfHealthCare(GENERAL_CATEGORY_ID).filter(
            type => type !== "Medical products, until 2026"
        );

        expect(getTypesOfHealthCare(CHILDREN_CATEGORY_ID)).toEqual(
            typesWithChildrenVersion.map(type => `${type} for children`)
        );
    });

    it("should place each value of a type for children in its column", () => {
        const rows = new TableBuilderByTypeOfHealthcare().buildRows({
            currentRowsInTable: [],
            policyExplorerCategoryId: CHILDREN_CATEGORY_ID,
            policyExplorerSubcategoriesIds: TableBuilderByTypeOfHealthcare.fillSubcategories(CHILDREN_CATEGORY_ID, [
                GLASSES_FOR_CHILDREN,
            ]),
            dataValuesByGroup: [
                givenADataValue("aUDeeZmA8G9", "cap"),
                givenADataValue("xqFLljQzpyh", "exemptions"),
                givenADataValue("Z3EAjM41Iq6", "reduced"),
                givenADataValue("oRpHi2jrBgI", "type"),
                givenADataValue("g0JFOXhN9no", "apply"),
            ],
            orgUnitName: "Spain",
            period: "2024",
            references: "",
        });

        expect(rows.map(row => row.map(cell => cell.value))).toEqual([
            ["Spain", "2024", GLASSES_FOR_CHILDREN, "apply", "type", "reduced", "exemptions", "cap"],
        ]);
    });
});

function givenADataValue(dataElement: string, value: string): DataValueSetsDataValue {
    return {
        dataElement,
        value,
        period: "2024",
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
