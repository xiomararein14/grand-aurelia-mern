const express = require("express");

const {
  createReservation,
  getMyReservations,
  getReservationById,
  updateReservation,
  cancelReservation,
  deleteReservation,
} = require("../controllers/reservationController");

const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all reservation routes
router.use(requireAuth);

// CREATE: Create a new reservation
router.post("/", createReservation);

// READ: Retrieve all personal reservations
router.get("/", getMyReservations);

// READ: Retrieve a specific personal reservation
router.get("/:id", getReservationById);

// UPDATE: Modify an existing reservation
router.put("/:id", updateReservation);

// UPDATE: Cancel an existing reservation
router.patch("/:id/cancel", cancelReservation);

// DELETE: Delete a cancelled reservation
router.delete("/:id", deleteReservation);

module.exports = router;
