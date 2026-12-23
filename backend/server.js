import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import scanRoutes from "./routes/scanRoutes.js";

dotenv.config();

const app = express();

// ===============================
// Middleware
// ===============================

app.use(cors());
app.use(express.json());

// ===============================
// Authentication Routes
// ===============================

app.use("/api/auth", authRoutes);
app.use("/api/scans", scanRoutes);

// ===============================
// Welcome API
// ===============================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to ThreatLens AI API",
        version: "1.0.0"
    });
});

// ===============================
// Server Health Check
// ===============================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ThreatLens AI server is running",
        timestamp: new Date().toISOString()
    });
});

// ===============================
// PostgreSQL Health Check
// ===============================

app.get("/api/db-health", async(req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS database_time"
        );

        res.status(200).json({
            success: true,
            message: "PostgreSQL connected successfully",
            database: "threatlens_db",
            time: result.rows[0].database_time
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// ===============================
// 404 Handler
// ===============================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found"
    });
});

// ===============================
// Global Error Handler
// ===============================

app.use((error, req, res, next) => {
    console.error("Server error:", error);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// ===============================
// Start Server
// ===============================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("ThreatLens AI Backend");
    console.log(`Server running on port ${PORT}`);
    console.log("Authentication routes enabled");
    console.log("------------------------------------");
});