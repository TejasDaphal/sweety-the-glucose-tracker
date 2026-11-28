
const express = require("express");

const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");

const {
  createReading,
  getReadings,
  updateReading,
  deleteReading,
} = require("../controllers/reading.controller");

// All reading routes require authentication
router.use(authenticateToken);

// GET all readings belonging to the logged-in user
router.get("/", getReadings);

// CREATE a new glucose reading
router.post("/", createReading);

// UPDATE an existing glucose reading
router.put("/:id", updateReading);

// DELETE a glucose reading
router.delete("/:id", deleteReading);

module.exports = router;
