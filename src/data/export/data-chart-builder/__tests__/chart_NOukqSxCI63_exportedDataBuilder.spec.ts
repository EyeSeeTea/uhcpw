import { DATA_TAB_NAME, NOTES_TAB_NAME } from "../../../repositories/indicator-explorer/AnalyticsD2Repository";
import { Tab } from "../../exportToCSV";
import { chart_NOukqSxCI63_exportedDataBuilder } from "../chart_NOukqSxCI63_exportedDataBuilder";
import { DATA_TAB_HEADERS, orgUnits } from "./data/exportedChartTestData";

const CHART_NAME = "Financial hardship: Households with catastrophic health spending (single year, bar chart)";
const PARAMETER = "Households with catastrophic health spending";

const notesTab: Tab = { name: NOTES_TAB_NAME, data: [["Source: UHC Watch."]] };

function buildTabs(rows: string[][]): Tab[] {
    return [notesTab, { name: DATA_TAB_NAME, data: [[CHART_NAME], DATA_TAB_HEADERS, ...rows] }];
}

describe("chart_NOukqSxCI63_exportedDataBuilder", () => {
    it("exports one country per row, sorted from the lowest to the highest value", () => {
        const tabs = buildTabs([
            [PARAMETER, "Georgia", "2024", "19.49"],
            [PARAMETER, "Ireland", "2016", "1.23"],
            [PARAMETER, "Spain", "2020", "2.86"],
        ]);

        const exportedTabs = chart_NOukqSxCI63_exportedDataBuilder(tabs, CHART_NAME, orgUnits);

        expect(exportedTabs).toEqual([
            notesTab,
            {
                name: DATA_TAB_NAME,
                data: [
                    [CHART_NAME],
                    ["Country Year", "Country Year", PARAMETER],
                    ["Ireland 2016", "IRE 2016", 1.23],
                    ["Spain 2020", "SPA 2020", 2.86],
                    ["Georgia 2024", "GEO 2024", 19.49],
                ],
            },
        ]);
    });

    it("exports only the header rows when there are no countries", () => {
        const exportedTabs = chart_NOukqSxCI63_exportedDataBuilder(buildTabs([]), CHART_NAME, orgUnits);

        expect(exportedTabs).toEqual([
            notesTab,
            { name: DATA_TAB_NAME, data: [[CHART_NAME], ["Country Year", "Country Year", PARAMETER]] },
        ]);
    });
});
