type SortedCategoryNames = {
    combinedIndicators: string;
    financialHardship: string;
    unmetNeed: string;
    healthSpending: string;
    householdHealthSpending: string;
};

export const sortedCategoryNames: SortedCategoryNames = {
    householdHealthSpending: "Household spending on health (survey data)",
    financialHardship: "Financial hardship",
    unmetNeed: "Unmet need",
    healthSpending: "Health spending (health accounts data)",
    combinedIndicators: "Combined indicators",
};

type SortedSubcategoryNames = {
    countryLevel: string;
    comparative: string;
};

export const sortedSubcategoryNames: SortedSubcategoryNames = {
    countryLevel: "Country level",
    comparative: "Comparative",
};

// Last row that the chart reads in the Excel templates with one country per row
export const LAST_COUNTRY_ROW_IN_TEMPLATE = 105;

export const sortedCharts: string[] = [
    // Household spending on health (survey data) - country level
    "pWFRTFfh5mA",
    "qipBCG0Hc9Y",
    "fY7K8ATEDgQ",
    "cGE32OzPgMS",
    "uRZCilOIr1C",
    "sjgCABd3zK7",
    // Household spending on health (survey data) - comparative
    "GNUHM5lQMTp",
    // Financial hardship - country level
    "jFtGKQIQTGp",
    "Y31jQX5PVdI",
    "NOR4oxtMVxP",
    "geNXcoXc3mf",
    "hpO1ZyFXpCz",
    "ZxNdsDM8NSb",
    "q5ldoFcgkSn",
    "TzWcDtEOTPX",
    "AjY0AISVVs5_dVRGqsjce2n",
    "hEuM5hv2vVg_JljTfo2KUid",
    "Uf4B2PFIO6f_VQyARVycY60",
    // Financial hardship - comparative
    "dbc87Ljw8uN",
    "NOukqSxCI63",
    "c5Cx8pOI9aj",
    "GimM6ANOKhd",
    "WDUV9ZrJiNC",
    "VB7bdJ8ZXya",
    "mcNfvQaVbfy",
    "DefU3mkASo6",
    // Unmet need - country level
    "rT39aStYqI3",
    "nhaxK33nlhb",
    // Unmet need - comparative
    "xJhFIBuwGVC",
    "EtHaEt6bnm5_nlYSkEMZxgN",
    "TLMsmCsJJ2U",
    "zkEtsohZTTf",
    "AophAEpx5e0_BOcLONPSyYS",
    "eBxPw4kUnLU",
    "eibYs7QySNk",
    "MfLZYD6QCPy",
    "oaYpnZIdm5C",
    "wFITZgQ3udq",
    // Health spending (health accounts data) - country level
    "OB4SCQfCzwz",
    "z6nPPMMbOw5",
    "flLqTxfuuWI",
    // Health spending (health accounts data) - comparative
    "CdqVV1Ib0XS",
    "qRl2vEbBY0u",
    "BpIwF88XezK",
    "bGXcyPKaMWD",
    "ZZAcIv6O9LY",
    "B4CnzUqVR3n",
    "iMI82inOBiD",
    "xKmSHeJ1GXq",
    "fk2LtKtsiQG",
    "BYAT5Woc9EJ",
    "nD19UhusyuR",
    "ToEa2VuZLDt",
    "twyY1ulr7uD",
    "d3kq9OCv8tH",
    "y4qAv6eW4nb",
    "AQ8dYmv00zb",
    // Combined indicators
    "kIpnMBaBvZ9",
    "mUjcWO90CRr",
    "eEKRLRR4mDk",
    "IXF2wBMnwpa",
];
