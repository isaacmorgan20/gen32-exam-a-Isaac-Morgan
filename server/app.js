import express from "express";
import cors from "cors";
import mongoose from "mongoose";

// The Express app. The Fish model is passed in for testing.
export function createApp(Fish, { clientUrl } = {}) {
    const app = express();

    // Middleware must run before routes.
    app.use(cors());
    app.use(express.json());

    app.get("/health", (req, res) => {
        res.json({ status: "ok" });
    });

    // GET all fish, with filters and newest first.
    app.get("/api/fish", async (req, res, next) => {
        try {
            const filter = {};

            if (req.query.status) {
                filter.status = req.query.status;
            }

            if (req.query.inStock === "true") {
                filter.inStock = true;
            } else if (req.query.inStock === "false") {
                filter.inStock = false;
            }

            const fish = await Fish.find(filter).sort({ createdAt: -1 });

            res.json(fish);
        } catch (error) {
            next(error);
        }
    });

    // GET one fish by ID.
    app.get("/api/fish/:id", async (req, res, next) => {
        try {
            const fish = await Fish.findById(req.params.id);

            if (!fish) {
                return res.status(404).json({
                    error: "Fish not found"
                });
            }

            res.json(fish);
        } catch (error) {
            next(error);
        }
    });

    // POST a new fish.
    app.post("/api/fish", async (req, res, next) => {
        try {
            const { name, price, status, inStock } = req.body;

            const fish = await Fish.create({
                name,
                price,
                status,
                inStock
            });

            res.status(201).json(fish);
        } catch (error) {
            next(error);
        }
    });

    // PATCH fish stock.
    app.patch("/api/fish/:id/stock", async (req, res, next) => {
        try {
            const fish = await Fish.findByIdAndUpdate(
                req.params.id,
                { inStock: req.body.inStock },
                { new: true, runValidators: true }
            );

            if (!fish) {
                return res.status(404).json({
                    error: "Fish not found"
                });
            }

            res.json(fish);
        } catch (error) {
            next(error);
        }
    });

    // DELETE a fish.
    app.delete("/api/fish/:id", async (req, res, next) => {
        try {
            const fish = await Fish.findByIdAndDelete(req.params.id);

            if (!fish) {
                return res.status(404).json({
                    error: "Fish not found"
                });
            }

            res.status(204).end();
        } catch (error) {
            next(error);
        }
    });

    // JSON response for unknown routes.
    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    // Central error-handling middleware.
    app.use((error, req, res, next) => {
        // Invalid JSON.
        if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
            return res.status(400).json({
                error: "Invalid JSON"
            });
        }

        // Invalid MongoDB ID.
        if (error.name === "CastError" || error.name === "BSONError") {
            return res.status(400).json({
                error: "Invalid id"
            });
        }

        // Validation errors.
        if (error.name === "ValidationError") {
            return res.status(400).json({
                error: error.message
            });
        }

        // Unexpected errors: never expose database details.
        res.status(500).json({
            error: "Server error"
        });
    });

    return app;
}
