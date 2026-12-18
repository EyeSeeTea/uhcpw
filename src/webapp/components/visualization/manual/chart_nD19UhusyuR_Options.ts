import { ChartSource } from "./chartOptions";
import { comparativeColumnChartOptions } from "./generic/comparativeColumnChartOptions";
import { getChartSourceFilteredByLastAvailableYear } from "./utils/getChartSourceFilteredByLastAvailableYear";

const seriesNames: Record<string, string> = {
    ygo5a7mdudU: "Voluntary health insurance as a share of current spending on health",
};

const seriesColors: Record<string, string> = {
    ygo5a7mdudU: "#00b050",
};

export const chart_nD19UhusyuR_Options: (chartSource: ChartSource) => Highcharts.Options = chartSource => {
    const chartSourceWithFilteredRows = getChartSourceFilteredByLastAvailableYear(chartSource);

    return {
        ...comparativeColumnChartOptions({
            chartSource: chartSourceWithFilteredRows,
            seriesNames,
            seriesColors,
            useRegionColors: true,
        }),
        legend: {
            enabled: false,
        },
        yAxis: {
            ...comparativeColumnChartOptions({
                chartSource: chartSourceWithFilteredRows,
                seriesNames,
                seriesColors,
                useRegionColors: true,
            })?.yAxis,
            title: {
                text: "Current spending health (%)",
                style: { fontSize: "13px" },
            },
        },
    };
};
