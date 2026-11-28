
const express = require("express");
const cors = require("cors");

const app = express();

const authRoutes = require("./routes/auth.routes");
const readingRoutes = require("./routes/reading.routes");
const reportRoutes = require("./routes/report.routes");
// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);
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
