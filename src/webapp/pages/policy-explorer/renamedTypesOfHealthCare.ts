import { CATEGORY_BY_TYPE_OF_HEALTHCARE } from "../../../data/repositories/policy-explorer/PolicyExplorerCategoryD2Repository";

const USER_CHARGES_CATEGORY_ID = CATEGORY_BY_TYPE_OF_HEALTHCARE.USER_CHARGES;

const currentNamesByOldName = new Map([
    ["Primary care visits", "Outpatient primary care visits"],
    ["Emergency care", "Outpatient emergency visits"],
    ["Medical products", "Medical products, until 2026"],
    ["Diagnostics tests", "Diagnostic tests"],
    ["Dental care visits", "Dental visits"],
]);

/**
 * The names of the types of health care are the ids in the URL, so links shared before they were renamed have the old
 * ones. Only the table changed its names: the comparative policy chart still uses the old ones.
 */
export function replaceOldTypesOfHealthCare(categories: Record<string, string[]>): Record<string, string[]> {
    const typesOfHealthCare = categories[USER_CHARGES_CATEGORY_ID];
    if (!typesOfHealthCare) return categories;

    return {
        ...categories,
        [USER_CHARGES_CATEGORY_ID]: typesOfHealthCare.map(name => currentNamesByOldName.get(name) ?? name),
    };
}
