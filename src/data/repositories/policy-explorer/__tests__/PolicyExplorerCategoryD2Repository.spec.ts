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
import { PolicyExplorerCategory } from "../../../../domain/entities/policy-explorer/PolicyExplorerCategory";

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

describe("Policy explorer category repository", () => {
    beforeAll(() => mockWebServer.start());
    afterEach(() => mockWebServer.resetHandlers());
    afterAll(() => mockWebServer.close());

    it("should return a expected categories", async () => {
        givenADataSet();

        const response = await policyExplorerCategoryRepository.getAll().runAsync();

        const category = response.data?.[0];

        verifyCategory(category);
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

function verifyCategory(category?: PolicyExplorerCategory) {
    if (!category) fail("Category is undefined");
    expect(category.id).toBe("COMPARATIVE_POLICY_CHARTS_CATEGORY_GROUP_ID");
    expect(category.name).toBe("Comparative policy charts");
    // TODO: /api/events mockup overlap between event infos and event programs
    // expect(category.description).toBe(
    //     "This section focuses on the basis for entitlement to publicly financed health care. It describes the basis for entitlement; entitlements for refugees, asylum seekers and undocumented migrants; and the groups of people who lack coverage and their entitlements."
    // );
}

export {};

function givenASection(id: string, displayName: string, dataElementId: string, dataElementCode: string) {
    return {
        id,
        displayName,
        dataElements: [{ id: dataElementId, code: dataElementCode, valueType: "LONG_TEXT" }],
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
