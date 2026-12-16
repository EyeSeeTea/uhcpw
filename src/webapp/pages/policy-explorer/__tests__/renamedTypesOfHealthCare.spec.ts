import { replaceOldTypesOfHealthCare } from "../renamedTypesOfHealthCare";

const TABLE_CATEGORY_ID = "u800TAhsIBY";
const CHART_CATEGORY_ID = "u800TAhsIBY_Cat";
const OLD_NAMES = [
    "Primary care visits",
    "Emergency care",
    "Medical products",
    "Diagnostics tests",
    "Dental care visits",
];

describe("replaceOldTypesOfHealthCare", () => {
    it("should replace the old names of the table", () => {
        expect(replaceOldTypesOfHealthCare({ [TABLE_CATEGORY_ID]: OLD_NAMES })).toEqual({
            [TABLE_CATEGORY_ID]: [
                "Outpatient primary care visits",
                "Outpatient emergency visits",
                "Medical products, until 2026",
                "Diagnostic tests",
                "Dental visits",
            ],
        });
    });

    it("should keep the names that did not change", () => {
        const categories = { [TABLE_CATEGORY_ID]: ["Inpatient care", "Medical products: glasses"] };

        expect(replaceOldTypesOfHealthCare(categories)).toEqual(categories);
    });

    it("should keep the names of the comparative policy chart", () => {
        const categories = { [CHART_CATEGORY_ID]: OLD_NAMES };

        expect(replaceOldTypesOfHealthCare(categories)).toEqual(categories);
    });
});
