
// "GH₵ 45.00"
export function formatPrice(amount) {
    return "GH₵ " + Number(amount).toFixed(2);
}

// basket is a list of { fish, kilos }
export function basketTotal(basket) {
    return basket.reduce(
        (sum, line) => sum + (line.fish.price * line.kilos),
        0
    );
}

// Keep fish whose name contains the search text.
export function filterFish(list, text) {
    const searchText = text.trim().toLowerCase();

    if (!searchText) {
        return list;
    }

    return list.filter((fish) =>
        fish.name.toLowerCase().includes(searchText)
    );
}
