import { PolicyExplorerCell } from "../../../../domain/entities/policy-explorer/PolicyExplorer";

type Table = Readonly<{ columns: PolicyExplorerCell[]; rows: PolicyExplorerCell[][] }>;

/** Removes the columns that have no data in any row. Some tables fill their cells without data with a value */
export function removeColumnsWithoutData(
    columns: PolicyExplorerCell[],
    rows: PolicyExplorerCell[][],
    valueWithoutData = ""
): Table {
    const hasData = (columnIndex: number) =>
        rows.some(row => {
            const value = row[columnIndex]?.value;
            return !!value && value !== valueWithoutData;
        });

    const columnsWithData = columns.map((_column, columnIndex) => hasData(columnIndex));

    return {
        columns: columns.filter((_column, index) => columnsWithData[index]),
        rows: rows.map(row => row.filter((_cell, index) => columnsWithData[index])),
    };
}
