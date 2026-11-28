
const express = require("express");

const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");

const {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
} = require("../controllers/report.controller");

// All report routes require authentication
router.use(authenticateToken);

// Daily report: /api/reports/daily?date=2026-11-28
router.get("/daily", getDailyReport);

// Month-to-date: /api/reports/month-to-date?date=2026-11-28
router.get("/month-to-date", getMonthToDateReport);

// Monthly report: /api/reports/monthly?month=2026-10
router.get("/monthly", getMonthlyReport);

module.exports = router;

