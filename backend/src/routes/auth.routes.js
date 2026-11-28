
const express = require("express");

const router = express.Router();

const {
  signup,
  login,
  getCurrentUser,
} = require("../controllers/auth.controller");

const authenticateToken = require("../middleware/auth.middleware");

// Signup
router.post("/signup", signup);

// Login
router.post("/login", login);

// Protected route - requires a valid JWT
router.get("/me", authenticateToken, getCurrentUser);

module.exports = router;
