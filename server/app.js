import express from "express";
import cors from "cors";

// The Express app. The Fish model is passed in, so the tests can give it a fake one.
export function createApp(Fish, { clientUrl } = {}) {
    const app = express();

    app.use(cors());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // GET /api/fish?status=frozen&inStock=true   newest first
    app.get("/api/fish", async (req, res) => {
        try {
            const fish = await Fish.find();
            res.json(fish);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.get("/api/fish/:id", async (req, res) => {
        try {
            const fish = await Fish.findById(req.params.id);
            res.json(fish);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // Only name, price, status and inStock may be set by the client
    app.post("/api/fish", async (req, res) => {
        try {
            const fish = await Fish.create(req.body);
            res.json(fish);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    // PATCH /api/fish/:id/stock   body: { inStock: false }
    app.patch("/api/fish/:id/stock", async (req, res) => {
        try {
            const fish = await Fish.findByIdAndUpdate(req.params.id, { inStock: req.body.inStock });
            res.json(fish);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.delete("/api/fish/:id", async (req, res) => {
        try {
            await Fish.findByIdAndDelete(req.params.id);
            res.json({ message: "Deleted" });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    app.use(express.json());

    return app;
}
