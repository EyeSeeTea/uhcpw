import { MockWebServer } from "../../../../utils/MockWebServer";
import { Instance } from "../../../entities/Instance";
import { getD2APiFromInstance } from "../../../../utils/d2-api";
import policyExplorerDataSet from "./data/policyExplorerDataSet.json";
import policyExplorerProgram from "./data/policyExplorerProgram.json";
import policyExplorerEvent from "./data/policyExplorerEvent.json";
import infoNotes from "./data/infoNotes.json";
import dataElementsNotes from "./data/dataElementsNotes.json";
import optionSetsAreaType from "./data/optionSetsAreaType.json";
import { PolicyExplorerCategoryD2Repository } from "../PolicyExplorerCategoryD2Repository";

const mockWebServer = new MockWebServer();
const instance = new Instance({ url: "/" });
const api = getD2APiFromInstance(instance);
const policyExplorerCategoryRepository = new PolicyExplorerCategoryD2Repository(api);

const MAIN_GAPS_CATEGORY_ID = "e6cfI6vWYEF";

const dataSetWithoutMainGapsSection = {
    dataSets: [
        {
            sections: [
                givenASection("uG2PbDfOc0w", "Population coverage", "eSyCsKNBnD2", "gaps_pop_cover_info"),
                givenASection("W4CqlzcDPB1", "Service coverage", "iAgF9SHMfcB", "gaps_service_cover"),
                givenASection("mCMVwmnGWJF", "User charges (co-payments)", "e8wFwCV7zsz", "user_charges_main_gaps"),
            ],
        },
    ],
};

const dataSetWithUnorderedSections = {
    dataSets: [
        {
            sections: [
                givenASection("Dg4b8bTfEIr", "Changes in coverage policy", "", ""),
                givenASection("uImM4yTeeV3", "Voluntary health insurance", "", ""),
                givenASection("u800TAhsIBY", "User charges (co-payments) by type of care", "", ""),
                givenASection("mCMVwmnGWJF", "User charges (co-payments)", "", ""),
                givenASection("W4CqlzcDPB1", "Service coverage", "", ""),
                givenASection("uG2PbDfOc0w", "Population coverage", "", ""),
            ],
        },
    ],
};

const CHILDREN_CATEGORY_ID = "NxfgSxtiVwe";

const dataSetWithChildrenDataElements = {
    dataSets: [
        {
            sections: [
                givenASection("uG2PbDfOc0w", "Population coverage", "lwG1bCTdC7d", "basis_entit_children"),
                givenASection("W4CqlzcDPB1", "Service coverage", "NTvbfHOcpfs", "coverage_glasses_children"),
            ],
        },
    ],
};

const childrenLabels = [
    { id: "TxL2bz57i9m", code: "UHCW_PE_Children_Order", value: "E;A" },
    {
        id: "wtpH7SJ7Zdc",
        code: "UHCW_PE_Children_A_BasisEntit_Name",
        value: "Basis for entitlement for permanent resident children",
    },
    { id: "R8WXgMxejIv", code: "UHCW_PE_Children_E_CovGlasses_Name", value: "Coverage of glasses for children" },
];

const programWithChildrenSection = {
    programs: policyExplorerProgram.programs.map(program => ({
        ...program,
        programStages: program.programStages.map(stage => ({
            ...stage,
            programStageSections: [
                ...stage.programStageSections,
                {
                    id: CHILDREN_CATEGORY_ID,
                    displayName: "Policy Explorer - Coverage policy for children",
                    dataElements: childrenLabels.map(({ id, code }) => ({ id, code })),
                },
            ],
        })),
    })),
};

const eventWithChildrenLabels = {
    events: policyExplorerEvent.events.map(event => ({
        ...event,
        dataValues: [...event.dataValues, ...childrenLabels.map(({ id, value }) => ({ dataElement: id, value }))],
    })),
};

const CATEGORY_NAMES_IN_MENU_ORDER = [
    "Population coverage",
    "Service coverage",
    "User charges (co-payments)",
    "User charges (co-payments) by type of care",
    "Voluntary health insurance",
    "Changes in coverage policy",
    "Main gaps in coverage",
    "Coverage policy for children",
    "Comparative policy charts",
];

describe("Policy explorer category repository", () => {
    beforeAll(() => mockWebServer.start());
    afterEach(() => mockWebServer.resetHandlers());
    afterAll(() => mockWebServer.close());

    it("should return the categories in the order of the menu", async () => {
        givenADataSet({
            dataSet: dataSetWithUnorderedSections,
            program: programWithChildrenSection,
            event: eventWithChildrenLabels,
        });

        const response = await policyExplorerCategoryRepository.getAll().runAsync();

        expect(response.data?.map(({ name }) => name)).toEqual(CATEGORY_NAMES_IN_MENU_ORDER);
    });

    it.each([
        ["Population coverage", "UHCW_PE_PopCov_Order"],
        ["Service coverage", "UHCW_PE_ServCov_Order"],
        ["User charges (co-payments)", "UHCW_PE_UserCharges_Order"],
        ["Voluntary health insurance", "UHCW_PE_VolHeaIns_Order"],
        ["Main gaps in coverage", "UHCW_PE_MainGaps_Order"],
        ["Coverage policy for children", "UHCW_PE_Children_Order"],
    ])("should hide only %s when %s is empty", async (categoryName, orderCode) => {
        givenADataSet({
            dataSet: dataSetWithUnorderedSections,
            program: programWithChildrenSection,
            event: givenAnEventWithoutValue(eventWithChildrenLabels, orderCode),
        });

        const response = await policyExplorerCategoryRepository.getAll().runAsync();

        expect(response.data?.map(({ name }) => name)).toEqual(
            CATEGORY_NAMES_IN_MENU_ORDER.filter(name => name !== categoryName)
        );
    });

    it("should request to expected endpoints", async () => {
        givenADataSet();

        await policyExplorerCategoryRepository.getAll().runAsync();

        const requests = mockWebServer.allRequests;

        expect(requests?.some(r => (r.url.pathname = "/api/dataSets"))).toBe(true);
        expect(requests?.some(r => (r.url.pathname = "/api/programs"))).toBe(true);
        expect(requests?.some(r => (r.url.pathname = "/api/events"))).toBe(true);
        expect(requests?.some(r => (r.url.pathname = "/api/dataElements"))).toBe(true);
        expect(requests?.some(r => (r.url.pathname = "/api/optionSets"))).toBe(true);
    });

    describe("Main gaps in coverage, which has no section in the dataset", () => {
        it("should take the names from the setup program and the ids from the data elements of other sections", async () => {
            givenADataSet({ dataSet: dataSetWithoutMainGapsSection });

            const response = await policyExplorerCategoryRepository.getAll().runAsync();

            const category = response.data?.find(({ id }) => id === MAIN_GAPS_CATEGORY_ID);

            expect(category).toEqual({
                id: MAIN_GAPS_CATEGORY_ID,
                name: "Main gaps in coverage",
                subcategories: [
                    { id: "eSyCsKNBnD2", name: "Main gaps in population coverage TEST" },
                    { id: "iAgF9SHMfcB", name: "Main gaps in service coverage TEST" },
                    { id: "e8wFwCV7zsz", name: "Main gaps caused by user charges (co-payments) TEST" },
                ],
                description: "",
                type: "selectable",
            });
        });
    });

    describe("Coverage policy for children, which has no section in the dataset", () => {
        it("should follow the order of the setup program and reuse the data elements of other sections", async () => {
            givenADataSet({
                dataSet: dataSetWithChildrenDataElements,
                program: programWithChildrenSection,
                event: eventWithChildrenLabels,
            });

            const response = await policyExplorerCategoryRepository.getAll().runAsync();

            const category = response.data?.find(({ id }) => id === CHILDREN_CATEGORY_ID);

            expect(category).toEqual({
                id: CHILDREN_CATEGORY_ID,
                name: "Coverage policy for children",
                subcategories: [
                    { id: "NTvbfHOcpfs", name: "Coverage of glasses for children" },
                    { id: "lwG1bCTdC7d", name: "Basis for entitlement for permanent resident children" },
                ],
                description: "",
                type: "selectable",
            });
        });

        it("should not be in the categories when the setup program does not have its section", async () => {
            givenADataSet();

            const response = await policyExplorerCategoryRepository.getAll().runAsync();

            expect(response.data?.map(({ id }) => id)).not.toContain(CHILDREN_CATEGORY_ID);
        });
    });
});

export {};

function givenASection(id: string, displayName: string, dataElementId: string, dataElementCode: string) {
    return {
        id,
        displayName,
        dataElements: [{ id: dataElementId, code: dataElementCode, valueType: "LONG_TEXT" }],
    };
}

function givenAnEventWithoutValue(event: typeof eventWithChildrenLabels, code: string) {
    const dataElementId = programWithChildrenSection.programs
        .flatMap(program => program.programStages)
        .flatMap(stage => stage.programStageSections)
        .flatMap(section => section.dataElements)
        .find(dataElement => dataElement.code === code)?.id;

    return {
        events: event.events.map(({ dataValues, ...rest }) => ({
            ...rest,
            dataValues: dataValues.filter(({ dataElement }) => dataElement !== dataElementId),
        })),
    };
}

function givenADataSet(responses: { dataSet?: object; program?: object; event?: object } = {}) {
    const { dataSet = policyExplorerDataSet, program = policyExplorerProgram, event = policyExplorerEvent } = responses;

    mockWebServer.addRequestHandlers([
        {
            method: "get",
            endpoint: `/api/dataSets`,
            httpStatusCode: 200,
            response: dataSet,
        },
    ]);

    mockWebServer.addRequestHandlers([
        {
            method: "get",
            endpoint: `/api/events`,
            // endpoint: `/api/events?program=CXVECIdnmM1`,
            httpStatusCode: 200,
            response: infoNotes,
        },
    ]);

    mockWebServer.addRequestHandlers([
        {
            method: "get",
            endpoint: `/api/programs`,
            httpStatusCode: 200,
            response: program,
        },
    ]);

    mockWebServer.addRequestHandlers([
        {
            method: "get",
            endpoint: `/api/events`,
            // endpoint: `/api/events?program=${policyExplorerProgram_ID}`,
            httpStatusCode: 200,
            response: event,
        },
    ]);

    mockWebServer.addRequestHandlers([
        {
            method: "get",
            endpoint: `/api/dataElements`,
            httpStatusCode: 200,
            response: dataElementsNotes,
        },
    ]);

    mockWebServer.addRequestHandlers([
        {
            method: "get",
            endpoint: `/api/optionSets`,
            httpStatusCode: 200,
            response: optionSetsAreaType,
        },
    ]);
}
