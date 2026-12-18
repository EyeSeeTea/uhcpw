import _ from "lodash";
import {
    COUNTRY_AREA_COLUMN,
    COUNTRY_YEAR_COLUMN,
    INDICATOR_COLUMN,
    VALUE_COLUMN,
    YEAR_COLUMN,
} from "../repositories/indicator-explorer/utils/sortColumnsAndDataRows";

/**
 * Turns one row per indicator into one row per country and year, with one column per indicator.
 * An indicator without data for a country stays empty, because 0 would read as a real value.
 */
export function getRowsByCountryYear(
    rows: ReadonlyArray<string[]>,
    indicatorsOrder: ReadonlyArray<string>
): string[][] {
    const [headerRow = [], ...dataRows] = rows;
    const indicatorIndex = headerRow.indexOf(INDICATOR_COLUMN);
    const countryIndex = headerRow.indexOf(COUNTRY_AREA_COLUMN);
    const yearIndex = headerRow.indexOf(YEAR_COLUMN);
    const valueIndex = headerRow.indexOf(VALUE_COLUMN);

    if ([indicatorIndex, countryIndex, yearIndex, valueIndex].includes(-1)) return [...rows];

    const indicatorsWithData = _.uniq(dataRows.map(row => row[indicatorIndex] ?? ""));
    const indicators = _.uniq([
        ...indicatorsOrder.filter(indicator => indicatorsWithData.includes(indicator)),
        ...indicatorsWithData,
    ]);

    const rowsByCountryYear = _.groupBy(dataRows, row => getCountryYear(row[countryIndex], row[yearIndex]));

    const countryRows = Object.entries(rowsByCountryYear).map(([countryYear, rowsOfCountry]) => {
        const codeAndYear = rowsOfCountry[0]?.[yearIndex] ?? "";
        const hasCountryCode = codeAndYear.includes(" ");
        const values = indicators.map(
            indicator => rowsOfCountry.find(row => row[indicatorIndex] === indicator)?.[valueIndex] ?? ""
        );

        return [countryYear, hasCountryCode ? codeAndYear : countryYear, ...values];
    });

    return [[COUNTRY_YEAR_COLUMN, COUNTRY_YEAR_COLUMN, ...indicators], ...countryRows];
}

/** The year cell can have the country code before the year, as in "ALB 2020". */
function getCountryYear(country = "", codeAndYear = ""): string {
    const year = codeAndYear.split(" ").at(-1);
    return `${country} ${year}`;
}
