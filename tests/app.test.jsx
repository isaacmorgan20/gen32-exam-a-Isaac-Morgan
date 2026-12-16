/** @jest-environment jsdom */
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../client/src/App";

const seed = [
    { _id: "f1", name: "Tilapia", price: 45, status: "fresh", inStock: true },
    { _id: "f2", name: "Mackerel", price: 30, status: "fresh", inStock: true },
    { _id: "f3", name: "Shrimp", price: 80, status: "frozen", inStock: false },
].map((f) => Object.freeze(f));
Object.freeze(seed);

function makeApi(opts = {}) {
    return {
        getFish: jest.fn(() => (opts.failGet ? Promise.reject(new Error("network down")) : Promise.resolve(seed))),
        addFish: jest.fn(async (data) => ({ _id: "f9", status: "fresh", inStock: true, ...data })),
        removeFish: jest.fn(async () => null),
    };
}
const card = (name) => screen.getByText(name).closest("li");
const addButton = (name) => within(card(name)).getByRole("button", { name: "Add to basket" });
async function loaded(api = makeApi()) {
    render(<App api={api} />);
    await screen.findByText("Tilapia");
    return api;
}

describe("Client: the React app", () => {
    test("1. shows Loading... and then the fish", async () => {
        render(<App api={makeApi()} />);
        expect(screen.getByText(/loading/i)).toBeInTheDocument();
        expect(await screen.findByText("Tilapia")).toBeInTheDocument();
        expect(screen.getByText("Shrimp")).toBeInTheDocument();
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    test("2. if loading fails, an error message is shown", async () => {
        render(<App api={makeApi({ failGet: true })} />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Could not load fish");
        expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    test("3. prices are shown with the cedi sign and 2 decimals", async () => {
        await loaded();
        expect(within(card("Tilapia")).getByText("GH₵ 45.00")).toBeInTheDocument();
    });

    test("4. a sold-out fish shows a Sold out badge and its button is disabled", async () => {
        await loaded();
        expect(within(card("Shrimp")).getByText("Sold out")).toBeInTheDocument();
        expect(addButton("Shrimp")).toBeDisabled();
        expect(addButton("Tilapia")).toBeEnabled();
    });

    test("5. clicking Add to basket puts the fish in the basket (once per click)", async () => {
        const user = userEvent.setup();
        await loaded();
        expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
        await user.click(addButton("Tilapia"));
        expect(screen.getByText("Tilapia x 1 kg")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 45.00")).toBeInTheDocument();
    });

    test("6. adding the same fish again makes it 2 kg on ONE line", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Tilapia"));
        await user.click(addButton("Tilapia"));
        expect(screen.getAllByText(/Tilapia x/)).toHaveLength(1);
        expect(screen.getByText("Tilapia x 2 kg")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 90.00")).toBeInTheDocument();
    });

    test("7. the total adds up different fish", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Tilapia"));
        await user.click(addButton("Mackerel"));
        expect(screen.getByText("Total: GH₵ 75.00")).toBeInTheDocument();
    });

    test("8. Clear basket empties the basket and the total", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.click(addButton("Tilapia"));
        await user.click(screen.getByRole("button", { name: "Clear basket" }));
        expect(screen.getByText("Your basket is empty.")).toBeInTheDocument();
        expect(screen.getByText("Total: GH₵ 0.00")).toBeInTheDocument();
    });

    test("9. the search box filters the fish (any capitals, extra spaces)", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.type(screen.getByLabelText("Search fish"), "  MACK ");
        expect(screen.getByText("Mackerel")).toBeInTheDocument();
        expect(screen.queryByText("Tilapia")).not.toBeInTheDocument();
    });

    test("10. a search with no match shows a friendly message", async () => {
        const user = userEvent.setup();
        await loaded();
        await user.type(screen.getByLabelText("Search fish"), "zzzzzz");
        expect(screen.getByText("No fish match your search.")).toBeInTheDocument();
    });

    test("11. adding a fish sends the trimmed name and a numeric price, shows it, and clears the form", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.type(screen.getByLabelText("Fish name"), "  Catfish  ");
        await user.type(screen.getByLabelText("Price"), "38");
        await user.click(screen.getByRole("button", { name: "Add fish" }));
        expect(await screen.findByText("Catfish")).toBeInTheDocument();
        expect(api.addFish).toHaveBeenCalledWith({ name: "Catfish", price: 38 });
        expect(screen.getByLabelText("Fish name")).toHaveValue("");
    });

    test("12. an empty fish name is never sent", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.type(screen.getByLabelText("Fish name"), "   ");
        await user.click(screen.getByRole("button", { name: "Add fish" }));
        expect(api.addFish).not.toHaveBeenCalled();
    });

    test("13. deleting a fish calls the API, removes the card and takes it out of the basket", async () => {
        const user = userEvent.setup();
        const api = await loaded();
        await user.click(addButton("Tilapia"));
        await user.click(screen.getByRole("button", { name: "Delete Tilapia" }));
        await waitFor(() => expect(screen.queryByText("Tilapia")).not.toBeInTheDocument());
        expect(api.removeFish).toHaveBeenCalledWith("f1");
        expect(screen.queryByText(/Tilapia x/)).not.toBeInTheDocument();
    });

    test("14. Tailwind: a responsive grid (1, 2 on md, 3 on lg) of rounded, padded, shadowed cards", async () => {
        await loaded();
        const grid = card("Tilapia").parentElement;
        ["grid", "grid-cols-1", "md:grid-cols-2", "lg:grid-cols-3"].forEach((c) => expect(grid.classList.contains(c)).toBe(true));
        const classes = Array.from(card("Tilapia").classList);
        expect(classes.some((c) => c.startsWith("rounded"))).toBe(true);
        expect(classes.some((c) => c.startsWith("p-"))).toBe(true);
        expect(classes.some((c) => c.startsWith("shadow"))).toBe(true);
    });
});
