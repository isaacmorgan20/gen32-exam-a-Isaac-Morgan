import { createApi } from "../client/src/api";

const BASE = "http://fish.test";
function mockFetch(status, json) {
    global.fetch = jest.fn(async () => ({
        ok: status < 400,
        status,
        json: async () => {
            if (json === undefined) throw new Error("no body");
            return json;
        },
    }));
}
afterEach(() => jest.restoreAllMocks());

describe("Client: the API helper", () => {
    test("1. getFish sends GET to /api/fish and returns the list", async () => {
        mockFetch(200, [{ _id: "f1" }]);
        expect(await createApi(BASE).getFish()).toEqual([{ _id: "f1" }]);
        expect(global.fetch.mock.calls[0][0]).toBe(BASE + "/api/fish");
    });

    test("2. a bad answer throws an Error with the server's message", async () => {
        mockFetch(400, { error: "Name is required" });
        await expect(createApi(BASE).getFish()).rejects.toThrow("Name is required");
    });

    test("3. addFish sends POST with a JSON header and a JSON body", async () => {
        mockFetch(201, { _id: "f9" });
        await createApi(BASE).addFish({ name: "Catfish", price: 38 });
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe(BASE + "/api/fish");
        expect(options.method).toBe("POST");
        expect(options.headers["Content-Type"]).toBe("application/json");
        expect(JSON.parse(options.body)).toEqual({ name: "Catfish", price: 38 });
    });

    test("4. removeFish sends DELETE to /api/fish/:id", async () => {
        mockFetch(204);
        await createApi(BASE).removeFish("f1");
        const [url, options] = global.fetch.mock.calls[0];
        expect(url).toBe(BASE + "/api/fish/f1");
        expect(options.method).toBe("DELETE");
    });

    test("5. removeFish works when the server answers 204 with no body", async () => {
        mockFetch(204);
        await expect(createApi(BASE).removeFish("f1")).resolves.not.toThrow();
    });
});
