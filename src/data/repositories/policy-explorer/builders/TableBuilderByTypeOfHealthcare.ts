import { DataValueSetsDataValue } from "@eyeseetea/d2-api/api";
import { TableBuilder } from "./TableBuilder";
import {
    PolicyExplorerCell,
    PolicyExplorerCellHeader,
    PolicyExplorerCellType,
} from "../../../../domain/entities/policy-explorer/PolicyExplorer";
import { COUNTRY_HEADER_NAME, EMPTY_DATA, PERIOD_HEADER_NAME } from "../PolicyExplorerD2Repository";
import { CATEGORY_BY_TYPE_OF_HEALTHCARE } from "../PolicyExplorerCategoryD2Repository";
import { Id } from "../../../../domain/entities/Ref";
import { Maybe } from "../../../../types/utils";

type DataElementsByTypeOfHealthCare = Readonly<Record<string, ReadonlyArray<Id>>>;

const USER_CHARGES_COLUMNS = [
    "User charges apply",
    "Type of user charge",
    "Reduced user charges",
    "Exemptions from user charges",
    "Cap on user charges",
] as const;

// The data elements of each type of health care are in the same order as USER_CHARGES_COLUMNS
const USER_CHARGES_DATA_ELEMENTS: DataElementsByTypeOfHealthCare = {
    "Outpatient primary care visits": ["giUCPiCe745", "mTB12rvpJWd", "b29bW9mc9C7", "tu36CFgEoh8", "mSgmJhjn4Bi"],
    "Outpatient specialist visits": ["SWX96A7gnpA", "wDQRlBezRAs", "ZkElvtoVJSd", "zsiuJlUSvAW", "o6d3FfwRVj7"],
    "Psychotherapy visits": ["hCut2gWc5Gj", "u80Za5692rX", "yaIOVBGrDoR", "rjILnclRJtV", "CZ76Yru4mzb"],
    "Outpatient emergency visits": ["WTtArv6Xvsy", "ibq7wtqnsns", "n8jFYyMKDaV", "SiNpgO1L5bG", "sASANfdEGUR"],
    "Outpatient prescribed medicines": ["gMAYqfQ5xAD", "EruJIoPKO1s", "KBW3D8lOlpg", "a67cjmP423S", "sk9g2PsK7vD"],
    "Medical products, until 2026": ["VroSbngmebX", "CpMWBaXJ91P", "P7qWfL7oluy", "yhSc51DOubT", "olgegohqR8l"],
    "Medical products: glasses": ["ddRkluec5Qj", "rDcPbgIUSNj", "AbFKG8y9JzE", "H4zZZqbmUF3", "AnkoLFjR5Cg"],
    "Medical products: hearing aids": ["pesmdX5K4Lw", "pEusgagy6cC", "t6rpK7WOAED", "JJDBpi9qZ9J", "YlHMKQDKaCc"],
    "Medical products: NCDs, mobility and daily living": [
        "h1mYn51rugT",
        "GMptsUAqhWf",
        "quwu3RrPyK0",
        "IZdCWbCOHv6",
        "URxke35Yy3C",
    ],
    "Diagnostic tests": ["OjTsewAuevP", "L2sCkhEbSfM", "NkHvpG471tm", "Cm6ngZTrVQR", "JLSGrrzqrW9"],
    "Emergency dental care": ["uAFUY8ahyTr", "PxtuBbSjO8a", "CoU4SrXpmLj", "IG6aECmgZMU", "yyVQzK8BUd7"],
    "Dental visits": ["rZlHlitEiFp", "PUXn0hz2JFX", "lXBWfAv1EJE", "M228fF4qKsx", "wZ9JynvumSQ"],
    "Dental care treatment": ["RtLyOZpUtqO", "Py0PrMRPlUj", "Bwx3a0w5orN", "KQVn9LNZPlq", "SINKYu3EMgX"],
    "Inpatient care": ["TaS7d80ciTe", "L6ly0Y1uCe2", "syr5O2Mj2vL", "Urb1llvnJV4", "Ai7ziQeOU53"],
    "Inpatient medicines": ["NJ8zBQdwnd2", "KfHkuuRZdBh", "lj174orsYYW", "eRfuZtUFbPK", "Ut93noOXsdK"],
};

// The data elements of each type of health care are in the same order as USER_CHARGES_COLUMNS
const USER_CHARGES_CHILDREN_DATA_ELEMENTS: DataElementsByTypeOfHealthCare = {
    "Outpatient primary care visits for children": [
        "C3Gpz8UbX4x",
        "qdi7Aw0gUfO",
        "Tr3a5o3z9jp",
        "Z1T5xOaIud3",
        "Qz38hGGZ7H5",
    ],
    "Outpatient specialist visits for children": [
        "HCtTrwaIZXM",
        "zyMGCixs7o5",
        "lw4ntrNz2iy",
        "xTDqYUjTbWI",
        "JRFl60vSLC6",
    ],
    "Psychotherapy visits for children": ["PKjlsa4SWSe", "DzHuWiSH9wz", "pZO9nU3R7pC", "Gzjv4mr2AjC", "h40mLdKMQbm"],
    "Outpatient emergency visits for children": [
        "KRCkrUJiDtw",
        "KwVLR7kcTFZ",
        "sK2HWJ2x43N",
        "G2M446ivQX5",
        "b2BHS9ntaps",
    ],
    "Outpatient prescribed medicines for children": [
        "WVEEUloC0mo",
        "gDHqAHHfRdB",
        "yTSRhRCDwVb",
        "IHBN0urrhQC",
        "bBANTjb5V5u",
    ],
    "Medical products: glasses for children": [
        "g0JFOXhN9no",
        "oRpHi2jrBgI",
        "Z3EAjM41Iq6",
        "xqFLljQzpyh",
        "aUDeeZmA8G9",
    ],
    "Medical products: hearing aids for children": [
        "lg1N8Oa8aVQ",
        "vrwyRzH412n",
        "cWNnI5P3T1R",
        "OBi85eTeuat",
        "CXVoySMaClR",
    ],
    "Medical products: NCDs, mobility and daily living for children": [
        "AWY0uXZs318",
        "FPdMV1ghZci",
        "V4tBMNVr5XX",
        "MIb333BmcUB",
        "ZDhToiwaD5J",
    ],
    "Diagnostic tests for children": ["GVZjQVD9GEg", "lzYY3U8R3KT", "EG1iqXXpfcs", "Z3a6sDCUMnW", "X5mGVssNO4W"],
    "Emergency dental care for children": ["LeB70ouNSDY", "mfO4zrlAvhO", "nCt7m3zGVzD", "iacLDgxriA8", "sbI63InOC4V"],
    "Dental visits for children": ["qNAPnDjShYE", "xJDgieWsvAM", "HNQ9NrejIJJ", "uh8Mhj9eMzf", "tHMoxCV6NLt"],
    "Dental care treatment for children": ["v5znvTbnoYE", "CicV1XC57MF", "KH1XfK21K8E", "thfM2NvjmlR", "LRo4gQy5z33"],
    "Inpatient care for children": ["RZ5mtivdglL", "jvPnTgXyNK9", "QiDU3amSASn", "WlyNNPz99lO", "PKknkLuoAit"],
    "Inpatient medicines for children": ["yQovsqqRV5w", "SE01CwsqxcO", "ax9CPiAmhEo", "XfsRTMcUJx0", "t82okrMQ2aq"],
};

const TYPES_OF_USER_CHARGE_COLUMNS = [
    "Fixed co-payment",
    "Percentage co-payment",
    "Reference pricing",
    "Deductible",
    "Balance billing",
    "Extra billing/full price",
] as const;

// The data elements of each type of health care are in the same order as TYPES_OF_USER_CHARGE_COLUMNS
const TYPES_OF_USER_CHARGE_DATA_ELEMENTS: DataElementsByTypeOfHealthCare = {
    "Primary care visits": ["EboejH0zPz9", "cBXErExkfsP", "uFiUQKJhltM", "xvfbvuNow1z", "BuXscQqeqt3", "AenLLMXSR2j"],
    "Outpatient specialist visits": [
        "oHXaoGjuNBz",
        "mXKLWeQblWM",
        "iho7qMihBEN",
        "H2f0XhUerVj",
        "gxOwKGHM5uM",
        "OVMONRywtGy",
    ],
    "Emergency care": ["NnTynkwUOLd", "AumlNzFYLzS", "RnRU6QWQtFO", "y1ZQGX2JSfk", "ZVvNouUFwSj", "U3EM7x9wA7q"],
    "Outpatient prescribed medicines": [
        "FPWimBd7wCe",
        "c6VoqBpnpxd",
        "asegoCEvyrS",
        "mik8Xg9vOeV",
        "phzaWpXIfni",
        "ngo9UfDawgI",
    ],
    "Medical products": ["SgGPLj9ftfg", "AA6Ye2mqJHR", "xmaBfCQrnvo", "SAdCPb1pzvB", "rRtvOQKWekP", "ZhPZvGqaolU"],
    "Diagnostics tests": ["KGrh7f4UdO2", "jgb82HFCuoF", "z21e4xo33Gq", "yACvBd3ApA0", "bC0ASJpuYnX", "cMmiVU55Byh"],
    "Dental care visits": ["zZ0IhJeGF3G", "G68kPZZ43zG", "MDvxRjDZvDj", "U9QK3B63xKo", "VplpY1Yy1lR", "McgI8vrnFw6"],
    "Dental care treatment": ["sAxdNOgcV3H", "rajdlRWxCX4", "eUtTI5WTx9F", "r0iKZc6gEdK", "GaGhir32y1U", "DNTGpXo6buK"],
    "Inpatient care": ["UfpRQ2Ijiyb", "WdF9ezTBVNb", "BnI3YDe3flm", "ccDqDzq4b0x", "u1Eguha8n2H", "UUi5TUqljop"],
    "Inpatient medicines": ["KR7sMncAKlz", "q5cIxEo3MPq", "ZqAbKQHqhLR", "Dgg4Jc9U7Jn", "SUBFUbBNE8g", "IpwrxmI5FU7"],
};

type TypeOfHealthCareTable = Readonly<{
    columns: ReadonlyArray<string>;
    dataElementsByType: DataElementsByTypeOfHealthCare;
}>;

function getTypeOfHealthCareTable(policyExplorerCategoryId: string): TypeOfHealthCareTable {
    switch (policyExplorerCategoryId) {
        case CATEGORY_BY_TYPE_OF_HEALTHCARE.USER_CHARGES:
            return { columns: USER_CHARGES_COLUMNS, dataElementsByType: USER_CHARGES_DATA_ELEMENTS };
        case CATEGORY_BY_TYPE_OF_HEALTHCARE.USER_CHARGES_CHILDREN:
            return { columns: USER_CHARGES_COLUMNS, dataElementsByType: USER_CHARGES_CHILDREN_DATA_ELEMENTS };
        default:
            return { columns: TYPES_OF_USER_CHARGE_COLUMNS, dataElementsByType: TYPES_OF_USER_CHARGE_DATA_ELEMENTS };
    }
}

export function getTypesOfHealthCare(policyExplorerCategoryId: string): string[] {
    return Object.keys(getTypeOfHealthCareTable(policyExplorerCategoryId).dataElementsByType);
}

export const TYPE_OF_HEALTH_CARE_HEADER_NAME = "Type of health care";

export class TableBuilderByTypeOfHealthcare implements TableBuilder {
    buildColumns(params: { policyExplorerCategoryId: string }): PolicyExplorerCellHeader[] {
        const { columns } = getTypeOfHealthCareTable(params.policyExplorerCategoryId);

        const commonColumns: PolicyExplorerCellHeader[] = [
            { type: PolicyExplorerCellType.HEADER, value: COUNTRY_HEADER_NAME },
            { type: PolicyExplorerCellType.HEADER, value: PERIOD_HEADER_NAME },
            { type: PolicyExplorerCellType.HEADER, value: TYPE_OF_HEALTH_CARE_HEADER_NAME },
        ];

        const restColumns = columns.map<PolicyExplorerCellHeader>(columnName => ({
            type: PolicyExplorerCellType.HEADER,
            value: columnName,
        }));

        return [...commonColumns, ...restColumns];
    }

    buildRows(params: {
        currentRowsInTable: PolicyExplorerCell[][];
        policyExplorerCategoryId: string;
        policyExplorerSubcategoriesIds: string[];
        dataValuesByGroup: DataValueSetsDataValue[];
        orgUnitName: string;
        period?: string;
        references: string;
    }) {
        const {
            policyExplorerCategoryId,
            policyExplorerSubcategoriesIds,
            dataValuesByGroup,
            orgUnitName,
            period,
            references,
            currentRowsInTable,
        } = params;

        const { dataElementsByType } = getTypeOfHealthCareTable(policyExplorerCategoryId);

        const rows = Object.entries(dataElementsByType).reduce(
            (accRows: PolicyExplorerCell[][], [healthcareType, dataElementIds]) => {
                const healthCareSubcategorySelected = dataElementIds.every(dataElement =>
                    policyExplorerSubcategoriesIds.includes(dataElement)
                );

                if (!healthCareSubcategorySelected) {
                    return accRows;
                }

                const initCellsInRow: PolicyExplorerCell[] =
                    accRows.length === 0
                        ? [
                              { type: PolicyExplorerCellType.DATA, value: orgUnitName },
                              { type: PolicyExplorerCellType.DATA, value: period || EMPTY_DATA },
                              { type: PolicyExplorerCellType.HEADER, value: healthcareType },
                          ]
                        : [
                              { type: PolicyExplorerCellType.DATA, value: EMPTY_DATA },
                              { type: PolicyExplorerCellType.DATA, value: EMPTY_DATA },
                              { type: PolicyExplorerCellType.HEADER, value: healthcareType },
                          ];

                const restCellsInRow = dataElementIds.map(dataElementId => {
                    const dataValue = dataValuesByGroup.find(dv => dv.dataElement === dataElementId);
                    return {
                        type: PolicyExplorerCellType.DATA,
                        value: dataValue?.value || EMPTY_DATA,
                        references,
                    };
                });

                const row = [...initCellsInRow, ...restCellsInRow];

                const isAllRowEmpty = restCellsInRow.every(cell => !cell.value);
                return isAllRowEmpty ? accRows : [...accRows, row];
            },
            []
        );

        return [...currentRowsInTable, ...rows];
    }

    static fillSubcategories(policyExplorerCategoryId: string, subcategoriesSelected: Maybe<string[]>): Id[] {
        const { dataElementsByType } = getTypeOfHealthCareTable(policyExplorerCategoryId);

        return Object.entries(dataElementsByType).flatMap(([typeOfHealthCare, dataElementIds]) =>
            subcategoriesSelected?.includes(typeOfHealthCare) ? dataElementIds : []
        );
    }
}
