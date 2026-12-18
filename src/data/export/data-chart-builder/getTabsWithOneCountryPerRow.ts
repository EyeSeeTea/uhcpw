import { DATA_TAB_NAME } from "../../repositories/indicator-explorer/AnalyticsD2Repository";
import { TabsWithStringOrNumbers } from "../exportToCSV";

/**
 * Turns the data tab from one country per column into one country per row.
 * The chart name stays in the first row.
 */
export function getTabsWithOneCountryPerRow(tabs: ReadonlyArray<TabsWithStringOrNumbers>): TabsWithStringOrNumbers[] {
    return tabs.map(tab => {
        if (tab.name !== DATA_TAB_NAME) return tab;

        const [chartNameRow = [], ...rowsWithCountriesInColumns] = tab.data;
        const [headerRow = []] = rowsWithCountriesInColumns;
        const rowsWithOneCountryEach = headerRow.map((_, columnIndex) =>
            rowsWithCountriesInColumns.map(row => row[columnIndex] ?? null)
        );

        return { ...tab, data: [chartNameRow, ...rowsWithOneCountryEach] };
    });
}
