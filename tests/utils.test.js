import { formatPrice, basketTotal, filterFish } from "../client/src/utils";

describe("Client: helper functions", () => {
    test("1. formatPrice shows the cedi sign and 2 decimals", () => {
        expect(formatPrice(45)).toBe("GH₵ 45.00");
        expect(formatPrice(7.5)).toBe("GH₵ 7.50");
    });

    test("2. basketTotal multiplies price by kilos", () => {
        const basket = [{ fish: { price: 45 }, kilos: 2 }, { fish: { price: 30 }, kilos: 1 }];
        expect(basketTotal(basket)).toBe(120);
    });

    test("3. basketTotal of an empty basket is 0", () => {
        expect(basketTotal([])).toBe(0);
    });

    test("4. filterFish ignores capital letters", () => {
        const list = [{ name: "Tilapia" }, { name: "Mackerel" }];
        expect(filterFish(list, "MACK").map((f) => f.name)).toEqual(["Mackerel"]);
    });

    test("5. filterFish ignores extra spaces around the text", () => {
        const list = [{ name: "Tilapia" }, { name: "Mackerel" }];
        expect(filterFish(list, "  tila ").map((f) => f.name)).toEqual(["Tilapia"]);
    });

    test("6. filterFish with empty text keeps everything", () => {
        const list = [{ name: "Tilapia" }, { name: "Mackerel" }];
        expect(filterFish(list, "")).toHaveLength(2);
    });
});
