import { DATA_TAB_NAME } from "../../../repositories/indicator-explorer/AnalyticsD2Repository";
import { Tab } from "../../exportToCSV";
import { chart_DefU3mkASo6_exportedDataBuilder } from "../chart_DefU3mkASo6_exportedDataBuilder";
import { DATA_TAB_HEADERS, orgUnits } from "./data/exportedChartTestData";

const CHART_NAME = "Breakdown of households with catastrophic health spending by risk of impoverishment";

describe("chart_DefU3mkASo6_exportedDataBuilder", () => {
    it("exports one country per row with the values followed by their percentages", () => {
        const tabs: Tab[] = [
            {
                name: DATA_TAB_NAME,
                data: [
                    [CHART_NAME],
                    DATA_TAB_HEADERS,
                    ["Further impoverished", "Spain", "2020", "1"],
                    ["Impoverished", "Spain", "2020", "2"],
                    ["At risk of impoverishment", "Spain", "2020", "3"],
                    ["Not at risk of impoverishment", "Spain", "2020", "4"],
                ],
            },
        ];

        expect(chart_DefU3mkASo6_exportedDataBuilder(tabs, CHART_NAME, orgUnits)).toEqual([
            {
                name: DATA_TAB_NAME,
                data: [
                    [CHART_NAME],
                    [
                        "Country Year",
                        "Country Year",
                        "Further impoverished",
                        "Impoverished",
                        "At risk of impoverishment",
                        "Not at risk of impoverishment",
                        "Further impoverished (%)",
                        "Impoverished (%)",
                        "At risk of impoverishment (%)",
                        "Not at risk of impoverishment (%)",
                    ],
                    ["Spain 2020", "SPA 2020", 1, 2, 3, 4, 10, 20, 30, 40],
                ],
            },
        ]);
    });
});
