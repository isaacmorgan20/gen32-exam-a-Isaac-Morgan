// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);
        return response.json();
    }

    return {
        getFish: () => request("/api/fish"),
        addFish: (data) =>
            request("/api/fish", {
                method: "POST",
                body: JSON.stringify(data),
            }),
        removeFish: (id) => request("/api/fish/" + id, { method: "DELETE" }),
    };
}

