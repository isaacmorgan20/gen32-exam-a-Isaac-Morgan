// Talks to the back end. baseUrl is the address of the server.
export function createApi(baseUrl) {
    async function request(path, options) {
        const response = await fetch(baseUrl + path, options);

        if (response.status === 204) {
            return null;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        return data;
    }

    return {
        getFish: () => request("/api/fish"),

        addFish: (data) =>
            request("/api/fish", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            }),

        removeFish: (id) =>
            request("/api/fish/" + id, {
                method: "DELETE",
            }),
    };
}
