const express = require("express");

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profileController");

const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all profile routes
router.use(requireAuth);

// Retrieve personal information
router.get("/", getProfile);

// Update personal information
router.put("/", updateProfile);

// Change account password
router.put("/password", changePassword);

module.exports = router;
