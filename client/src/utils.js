// "GH₵ 45.00"
export function formatPrice(amount) {
    return "GH₵ " + amount;
}

// basket is a list of { fish, kilos }
export function basketTotal(basket) {
    return basket.reduce((sum, line) => sum + line.fish.price, 0);
}

// Keep the fish whose name contains the text (ignore capitals and extra spaces)
export function filterFish(list, text) {
    return list.filter((fish) => fish.name.includes(text));
}
