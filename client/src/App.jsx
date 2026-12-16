import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFish } from "./utils";

export function FishCard({ fish, onAdd, onDelete }) {
    return (
        <li className="card">
            <h3>{fish.name}</h3>
            <p>{formatPrice(fish.price)}</p>
            <span>{fish.status}</span>
            {/* TODO: if the fish is not in stock, show a "Sold out" badge */}
            <div>
                <button onClick={onAdd(fish)}>Add to basket</button>
                {/* TODO: the Add button must be disabled when the fish is not in stock */}
                <button aria-label={"Delete " + fish.name} onClick={() => onDelete(fish)}>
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
    // TODO: add state for loading and for an error message

    useEffect(() => {
        async function load() {
            try {
                const data = await api.getFish();
                setFish(data);
            } catch (err) {
                // nothing happens when it fails
            }
        }
        load();
    }, [api]);

    function addToBasket(item) {
        basket.push({ fish: item, kilos: 1 });
        setBasket(basket);
    }

    async function addFish(event) {
        event.preventDefault();
        const created = await api.addFish({ name: name, price: price });
        setFish([created, ...fish]);
        // TODO: ignore empty names, trim the name, send the price as a Number, clear the inputs
    }

    async function deleteFish(item) {
        await api.removeFish(item._id);
        // TODO: remove the fish from the list AND from the basket
    }

    const visible = filterFish(fish, search);

    return (
        <div>
            <h1>Volta Fish Market</h1>

            <form onSubmit={addFish}>
                <label htmlFor="fish-name">Fish name</label>
                <input id="fish-name" value={name} onChange={(e) => setName(e.target.value)} />
                <label htmlFor="fish-price">Price</label>
                <input id="fish-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                <button type="submit">Add fish</button>
            </form>

            <div>
                <label htmlFor="search">Search fish</label>
                <input id="search" onChange={(e) => setSearch(e.target.value)} />
            </div>

            {/* TODO: show the error message, the "Loading..." text, and "No fish match your search." */}
            <ul id="fish">
                {visible.map((item) => (
                    <FishCard fish={item} onAdd={addToBasket} onDelete={deleteFish} />
                ))}
            </ul>

            <section id="basket">
                <h2>Your basket</h2>
                <ul>
                    {basket.map((line) => (
                        <li>{line.fish.name} x {line.kilos} kg</li>
                    ))}
                </ul>
                <p>Total: {formatPrice(basketTotal(basket))}</p>
                {/* TODO: "Your basket is empty." when there is nothing in it, and a "Clear basket" button */}
            </section>
        </div>
    );
}
