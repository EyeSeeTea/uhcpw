import { DATA_TAB_NAME } from "../../../repositories/indicator-explorer/AnalyticsD2Repository";
import { Tab } from "../../exportToCSV";
import { chart_WDUV9ZrJiNC_exportedDataBuilder } from "../chart_WDUV9ZrJiNC_exportedDataBuilder";
import { DATA_TAB_HEADERS, orgUnits } from "./data/exportedChartTestData";

const CHART_NAME = "Households with catastrophic health spending on average and in the poorest quintile";
const ALL_HOUSEHOLDS = "All households";
const POOREST_QUINTILE = "Poorest consumption quintile";

describe("chart_WDUV9ZrJiNC_exportedDataBuilder", () => {
    it("exports one country per row and leaves the countries without value at the end", () => {
        const tabs: Tab[] = [
            {
                name: DATA_TAB_NAME,
                data: [
                    [CHART_NAME],
                    DATA_TAB_HEADERS,
                    [ALL_HOUSEHOLDS, "Georgia", "2024", "19.49"],
                    [POOREST_QUINTILE, "Georgia", "2024", "40.1"],
                    [ALL_HOUSEHOLDS, "Spain", "2020", "0"],
                    [POOREST_QUINTILE, "Spain", "2020", "5.2"],
                    [ALL_HOUSEHOLDS, "Ireland", "2016", "1.23"],
                    [POOREST_QUINTILE, "Ireland", "2016", "4.5"],
                ],
            },
        ];

        expect(chart_WDUV9ZrJiNC_exportedDataBuilder(tabs, CHART_NAME, orgUnits)).toEqual([
            {
                name: DATA_TAB_NAME,
                data: [
                    [CHART_NAME, null, null, null],
                    ["Country Year", "Country Year", ALL_HOUSEHOLDS, POOREST_QUINTILE],
                    ["Ireland 2016", "IRE 2016", 1.23, 4.5],
                    ["Georgia 2024", "GEO 2024", 19.49, 40.1],
                    ["Spain 2020", "SPA 2020", 0, 5.2],
                ],
            },
        ]);
    });
});
