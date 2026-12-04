const express = require("express");

const {
  getAllRooms,
  getRoomById,
  checkRoomAvailability,
} = require("../controllers/roomController");

const router = express.Router();

// Retrieve all active room types
router.get("/", getAllRooms);

// Check room availability
router.post("/availability", checkRoomAvailability);

// Retrieve a specific room type by ID
router.get("/:id", getRoomById);

module.exports = router;
