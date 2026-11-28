
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Sweety Glucose Tracker API is running",
  });
});

// Health check route
app.get("/api/health", async (req, res) => {
  try {
    const prisma = require("./config/prisma");

    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "API and database are working successfully",
      database: "Connected",
    });
  } catch (error) {
    console.error("Health check failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      database: "Disconnected",
    });
  }
});

module.exports = app;
