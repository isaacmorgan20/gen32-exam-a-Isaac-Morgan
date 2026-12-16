
import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFish } from "./utils";

export function FishCard({ fish, onAdd, onDelete }) {
    return (
        <li className="rounded-lg p-4 shadow-md">
            <h3 className="font-bold">{fish.name}</h3>
            <p>{formatPrice(fish.price)}</p>
            <span>{fish.status}</span>

            {!fish.inStock && (
                <span className="ml-2 rounded bg-red-100 px-2 py-1 text-red-700">
                    Sold out
                </span>
            )}

            <div className="mt-3 flex gap-2">
                <button
                    onClick={() => onAdd(fish)}
                    disabled={!fish.inStock}
                    className="rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
                >
                    Add to basket
                </button>

                <button
                    aria-label={"Delete " + fish.name}
                    onClick={() => onDelete(fish)}
                >
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fish, setFish] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            setLoading(true);
            setError("");

            try {
                const data = await api.getFish();
                setFish(data);
            } catch (err) {
                setError("Could not load fish");
                window.alert("Could not load fish");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [api]);

    function addToBasket(item) {
        setBasket((previousBasket) => {
            const existing = previousBasket.find(
                (line) => line.fish._id === item._id
            );

            if (existing) {
                return previousBasket.map((line) =>
                    line.fish._id === item._id
                        ? { ...line, kilos: line.kilos + 1 }
                        : line
                );
            }

            return [...previousBasket, { fish: item, kilos: 1 }];
        });
    }

    async function addFish(event) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) return;

        try {
            const created = await api.addFish({
                name: trimmedName,
                price: Number(price)
            });

            setFish((previousFish) => [created, ...previousFish]);

            setName("");
            setPrice("");
        } catch (err) {
            window.alert("Could not add fish");
        }
    }

    async function deleteFish(item) {
        try {
            await api.removeFish(item._id);

            setFish((previousFish) =>
                previousFish.filter((fish) => fish._id !== item._id)
            );

            setBasket((previousBasket) =>
                previousBasket.filter(
                    (line) => line.fish._id !== item._id
                )
            );
        } catch (err) {
            window.alert("Could not delete fish");
        }
    }

    const visible = filterFish(fish, search);

    return (
        <div className="p-4">
            <h1 className="mb-4 text-2xl font-bold">
                Volta Fish Market
            </h1>

            <form onSubmit={addFish} className="mb-6">
                <label htmlFor="fish-name">Fish name</label>
                <input
                    id="fish-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mb-3 block border p-2"
                />

                <label htmlFor="fish-price">Price</label>
                <input
                    id="fish-price"
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mb-3 block border p-2"
                />

                <button type="submit" className="rounded bg-blue-600 p-2 text-white">
                    Add fish
                </button>
            </form>

            <div className="mb-6">
                <label htmlFor="search">Search fish</label>
                <input
                    id="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="block border p-2"
                />
            </div>

            {error && <p role="alert">{error}</p>}

            {loading ? (
                <p>Loading...</p>
            ) : (
                <>
                    {visible.length === 0 && (
                        <p>No fish match your search.</p>
                    )}

                    <ul
                        id="fish"
                        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {visible.map((item) => (
                            <FishCard
                                key={item._id}
                                fish={item}
                                onAdd={addToBasket}
                                onDelete={deleteFish}
                            />
                        ))}
                    </ul>
                </>
            )}

            <section id="basket" className="mt-8">
                <h2 className="mb-3 text-xl font-bold">Your basket</h2>

                {basket.length === 0 ? (
                    <p>Your basket is empty.</p>
                ) : (
                    <>
                        <ul>
                            {basket.map((line) => (
                                <li key={line.fish._id}>
                                    {line.fish.name} x {line.kilos} kg
                                </li>
                            ))}
                        </ul>

                        <p className="mt-3 font-bold">
                            Total: {formatPrice(basketTotal(basket))}
                        </p>
                    </>
                )}

                <button
                    onClick={() => setBasket([])}
                    className="mt-3 rounded bg-red-600 p-2 text-white"
                >
                    Clear basket
                </button>
            </section>
        </div>
    );
}
