import { MockWebServer } from "../../../../utils/MockWebServer";
import { getD2APiFromInstance } from "../../../../utils/d2-api";
import { Instance } from "../../../entities/Instance";
import { mainPagesProgram } from "../../common/getMainPagesContent";
import { ReferenceTermsD2Repository } from "../ReferenceTermsD2Repository";

const mockWebServer = new MockWebServer();
const api = getD2APiFromInstance(new Instance({ url: "/" }));
const repository = new ReferenceTermsD2Repository(api);

describe("Abbreviation category headings", () => {
    beforeAll(() => mockWebServer.start());
    afterEach(() => mockWebServer.resetHandlers());
    afterAll(() => mockWebServer.close());

    it("looks up titles by category code and leaves missing or blank titles unset", async () => {
        mockWebServer.addRequestHandlers([
            {
                method: "get",
                endpoint: "/api/events",
                httpStatusCode: 200,
                response: request => ({
                    events:
                        request.url.searchParams.get("program") === mainPagesProgram
                            ? [
                                  {
                                      event: "mainPagesEv1",
                                      dataValues: [
                                          { dataElement: "m5r6y85Ia2t", value: "  Common terms  " },
                                          { dataElement: "P1x9kUIVlvt", value: "Country codes" },
                                          { dataElement: "TtWDiIpa3rS", value: "  " },
                                      ],
                                  },
                              ]
                            : [],
                }),
            },
        ]);
        mockWebServer.addRequestHandlers([
            {
                method: "get",
                endpoint: "/api/optionSets",
                httpStatusCode: 200,
                response: {
                    optionSets: [
                        {
                            options: [
                                { code: "LANGUAGE", displayName: "Language abbreviations", sortOrder: 2 },
                                { code: "GENERAL", displayName: "General abbreviations", sortOrder: 0 },
                                {
                                    code: "COUNTRIES_TERRITORIES_ENTITIES",
                                    displayName: "Countries, territories and entities",
                                    sortOrder: 1,
                                },
                                { code: "OTHER", displayName: "Other abbreviations", sortOrder: 3 },
                            ],
                        },
                    ],
                },
            },
        ]);

        const { data } = await repository.getAbbreviations().runAsync();

        expect(data?.categories).toEqual([
            { code: "GENERAL", name: "General abbreviations", heading: "Common terms" },
            {
                code: "COUNTRIES_TERRITORIES_ENTITIES",
                name: "Countries, territories and entities",
                heading: "Country codes",
            },
            { code: "LANGUAGE", name: "Language abbreviations" },
            { code: "OTHER", name: "Other abbreviations" },
        ]);
    });
});
