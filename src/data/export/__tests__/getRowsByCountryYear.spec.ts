import { getRowsByCountryYear } from "../getRowsByCountryYear";

const HEADERS = ["Indicator", "Country / Area", "Year", "Value"];
const PUBLIC_SPENDING = "Public spending on health";
const VOLUNTARY_INSURANCE = "Voluntary health insurance";
const OUT_OF_POCKET = "Out-of-pocket payments";
const INDICATORS_ORDER = [PUBLIC_SPENDING, VOLUNTARY_INSURANCE, OUT_OF_POCKET];

describe("getRowsByCountryYear", () => {
    it("returns one row per country with the indicators in the given order", () => {
        const rows = [
            HEADERS,
            [OUT_OF_POCKET, "Andorra", "AND 2020", "10.9"],
            [PUBLIC_SPENDING, "Andorra", "AND 2020", "73.2"],
            [VOLUNTARY_INSURANCE, "Andorra", "AND 2020", "15.9"],
            [PUBLIC_SPENDING, "Western Balkans", "WB 2020", "54.3"],
            [VOLUNTARY_INSURANCE, "Western Balkans", "WB 2020", "0"],
            [OUT_OF_POCKET, "Western Balkans", "WB 2020", "39"],
        ];

        expect(getRowsByCountryYear(rows, INDICATORS_ORDER)).toEqual([
            ["Country Year", "Country Year", PUBLIC_SPENDING, VOLUNTARY_INSURANCE, OUT_OF_POCKET],
            ["Andorra 2020", "AND 2020", "73.2", "15.9", "10.9"],
            ["Western Balkans 2020", "WB 2020", "54.3", "0", "39"],
        ]);
    });

    it("leaves the cell empty when a country has no data for an indicator", () => {
        const rows = [
            HEADERS,
            [OUT_OF_POCKET, "Albania", "ALB 2020", "15"],
            [PUBLIC_SPENDING, "Andorra", "AND 2020", "73.2"],
        ];

        expect(getRowsByCountryYear(rows, INDICATORS_ORDER)).toEqual([
            ["Country Year", "Country Year", PUBLIC_SPENDING, OUT_OF_POCKET],
            ["Albania 2020", "ALB 2020", "", "15"],
            ["Andorra 2020", "AND 2020", "73.2", ""],
        ]);
    });

    it("keeps one row per year when a country has several years", () => {
        const rows = [
            HEADERS,
            [OUT_OF_POCKET, "Albania", "ALB 2019", "14"],
            [OUT_OF_POCKET, "Albania", "ALB 2020", "15"],
        ];

        expect(getRowsByCountryYear(rows, [])).toEqual([
            ["Country Year", "Country Year", OUT_OF_POCKET],
            ["Albania 2019", "ALB 2019", "14"],
            ["Albania 2020", "ALB 2020", "15"],
        ]);
    });

    it("repeats the country name when the year has no country code", () => {
        const rows = [HEADERS, [OUT_OF_POCKET, "Albania", "2020", "15"]];

        expect(getRowsByCountryYear(rows, [])).toEqual([
            ["Country Year", "Country Year", OUT_OF_POCKET],
            ["Albania 2020", "Albania 2020", "15"],
        ]);
    });

    it("returns the same rows when a required column is missing", () => {
        const rows = [
            ["Indicator", "Country / Area", "Value"],
            [OUT_OF_POCKET, "Albania", "15"],
        ];

        expect(getRowsByCountryYear(rows, INDICATORS_ORDER)).toEqual(rows);
    });
});
