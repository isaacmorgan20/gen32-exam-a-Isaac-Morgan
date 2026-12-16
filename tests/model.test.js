import Fish from "../server/models/Fish";

// validate() resolves when the fish is fine, and rejects with the problems when it is not
const problems = (doc) => doc.validate().then(() => null, (error) => error);

describe("Server: the Fish schema", () => {
    test("1. a valid fish passes and gets its default values", async () => {
        const fish = new Fish({ name: "Tilapia" });
        expect(await problems(fish)).toBeNull();
        expect(fish.price).toBe(0);
        expect(fish.status).toBe("fresh");
        expect(fish.inStock).toBe(true);
    });

    test("2. name is required", async () => {
        const error = await problems(new Fish({}));
        expect(error.errors.name).toBeDefined();
    });

    test("3. name must be at least 3 characters, and is trimmed", async () => {
        expect((await problems(new Fish({ name: "Ab" }))).errors.name).toBeDefined();
        expect(new Fish({ name: "  Waakye  " }).name).toBe("Waakye");
    });

    test("4. price cannot be negative", async () => {
        const error = await problems(new Fish({ name: "Tilapia", price: -5 }));
        expect(error.errors.price).toBeDefined();
    });

    test("5. status must be fresh or frozen", async () => {
        expect((await problems(new Fish({ name: "Tilapia", status: "rotten" }))).errors.status).toBeDefined();
        expect(await problems(new Fish({ name: "Tilapia", status: "frozen" }))).toBeNull();
    });

    test("6. the schema adds createdAt and updatedAt automatically", () => {
        expect(Fish.schema.options.timestamps).toBeTruthy();
    });
});
