const express = require("express");

const {
  register,
  login,
  getCurrentUser,
  logout,
} = require("../controllers/authController");

const { requireAuth } = require("../middleware/authMiddleware");

const {
  authLimiter,
  registerLimiter,
} = require("../middleware/securityMiddleware");

const router = express.Router();

// Register a new user
router.post("/register", registerLimiter, register);

// Log in an existing user
router.post("/login", authLimiter, login);

// Get the currently authenticated user
router.get("/me", requireAuth, getCurrentUser);

// Log out the authenticated user
router.post("/logout", requireAuth, logout);

module.exports = router;
