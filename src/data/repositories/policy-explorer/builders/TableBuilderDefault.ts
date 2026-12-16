import { DataValueSetsDataValue } from "@eyeseetea/d2-api/api";
import { TableBuilder } from "./TableBuilder";
import {
    PolicyExplorerCell,
    PolicyExplorerCellHeader,
    PolicyExplorerCellType,
} from "../../../../domain/entities/policy-explorer/PolicyExplorer";
import { COUNTRY_HEADER_NAME, EMPTY_DATA, PERIOD_HEADER_NAME } from "../PolicyExplorerD2Repository";
import {
    PolicyExplorerSelectableCategory,
    PolicyExplorerSubcategory,
} from "../../../../domain/entities/policy-explorer/PolicyExplorerCategory";

export class TableBuilderDefault implements TableBuilder {
    buildColumns(params: {
        policyExplorerCategoryId: string;
        policyExplorerSubcategoriesIds: string[];
        programCategories?: PolicyExplorerSelectableCategory[];
    }): PolicyExplorerCellHeader[] {
        return [
            { type: PolicyExplorerCellType.HEADER, value: COUNTRY_HEADER_NAME },
            { type: PolicyExplorerCellType.HEADER, value: PERIOD_HEADER_NAME },
            ...this.getSelectedSubcategories(params).map<PolicyExplorerCellHeader>(subcategory => ({
                type: PolicyExplorerCellType.HEADER,
                value: subcategory.name,
            })),
        ];
    }

    buildRows(params: {
        currentRowsInTable: PolicyExplorerCell[][];
        policyExplorerCategoryId: string;
        policyExplorerSubcategoriesIds: string[];
        dataValuesByGroup: DataValueSetsDataValue[];
        orgUnitName: string;
        period?: string;
        references: string;
        programCategories?: PolicyExplorerSelectableCategory[];
    }): PolicyExplorerCell[][] {
        const { dataValuesByGroup, orgUnitName, period, references, currentRowsInTable } = params;

        const commonCellsInRow = [
            { type: PolicyExplorerCellType.DATA, value: orgUnitName },
            {
                type: PolicyExplorerCellType.DATA,
                value: period || EMPTY_DATA,
            },
        ];

        const restCellsInRow = this.getSelectedSubcategories(params).map(subcategory => {
            const dataValue = dataValuesByGroup.find(dv => dv.dataElement === subcategory.id);
            return {
                type: PolicyExplorerCellType.DATA,
                value: dataValue?.value || EMPTY_DATA,
                references,
            };
        });

        const row = [...commonCellsInRow, ...restCellsInRow];

        const isAllRowEmpty = restCellsInRow.every(cell => !cell.value);
        return isAllRowEmpty ? currentRowsInTable : [...currentRowsInTable, row];
    }

    // Columns and rows both use this list, so each value is always under its own header
    private getSelectedSubcategories(params: {
        policyExplorerCategoryId: string;
        policyExplorerSubcategoriesIds: string[];
        programCategories?: PolicyExplorerSelectableCategory[];
    }): PolicyExplorerSubcategory[] {
        const { policyExplorerCategoryId, policyExplorerSubcategoriesIds, programCategories } = params;

        return (
            programCategories
                ?.find(category => category.id === policyExplorerCategoryId)
                ?.subcategories.filter(subcategory => policyExplorerSubcategoriesIds.includes(subcategory.id)) || []
        );
    }
}
