const reservationRepository = require("../repositories/reservationRepository");
const roomRepository = require("../repositories/roomRepository");
const userRepository = require("../repositories/userRepository");

const { validateGuestCapacity } = require("../utils/roomValidator");

const { validateReservationDates } = require("../utils/dateValidator");

const {
  validateReservationInformation,
} = require("../utils/reservationValidator");

const { calculateRoomAvailability } = require("../utils/roomAvailability");

const { generateBookingReference } = require("../utils/bookingReference");
const { withReservationLock } = require("../utils/reservationLock");

// CREATE: Create a new reservation
const createReservation = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    const { roomId, checkIn, checkOut, guests } = req.body || {};

    // Validate selected room
    const room = await roomRepository.findRoomById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found.",
      });
    }

    // Validate guest capacity
    const capacityValidation = validateGuestCapacity(room, guests);

    if (!capacityValidation.valid) {
      return res.status(400).json({
        success: false,
        message: capacityValidation.message,
      });
    }

    // Validate reservation dates
    const dateValidation = validateReservationDates(checkIn, checkOut);

    if (!dateValidation.valid) {
      return res.status(400).json({
        success: false,
        message: dateValidation.message,
      });
    }

    // Validate guest information
    const informationValidation = validateReservationInformation(req.body);

    if (!informationValidation.valid) {
      return res.status(400).json({
        success: false,
        message: informationValidation.message,
      });
    }

    // Generate booking reference
    const bookingReference = await generateBookingReference();

    // Recheck room availability before saving
    const availability = await calculateRoomAvailability(
      room,
      checkIn,
      checkOut,
    );

    if (!availability.isAvailable) {
      return res.status(409).json({
        success: false,
        message: "Room is fully booked for your selected dates.",
      });
    }

    // Calculate reservation total
    const nights = dateValidation.nights;
    const totalAmount = nights * room.pricePerNight;

    // Store the reservation
    const reservation = await reservationRepository.createReservation({
      userId,
      roomId: room.id,
      roomName: room.name,
      pricePerNight: room.pricePerNight,
      checkIn,
      checkOut,
      guests,
      nights,
      totalAmount,
      guestInfo: informationValidation.guestInfo,
      termsAccepted: true,
      bookingReference,
      status: "upcoming",
    });

    return res.status(201).json({
      success: true,
      message: "Reservation created successfully.",
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

// READ: Retrieve all personal reservations
const getMyReservations = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    const reservations =
      await reservationRepository.findReservationsByUserId(userId);

    // Sort reservations from newest to oldest
    const sortedReservations = [...reservations].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );

    return res.status(200).json({
      success: true,
      count: sortedReservations.length,
      reservations: sortedReservations,
    });
  } catch (error) {
    next(error);
  }
};

// READ: Retrieve a specific personal reservation
const getReservationById = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    const reservation = await reservationRepository.findReservationById(
      req.params.id,
    );

    // Verify reservation existence and ownership
    if (!reservation || reservation.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE: Modify an existing personal reservation
const updateReservation = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    // Retrieve existing reservation
    const existingReservation = await reservationRepository.findReservationById(
      req.params.id,
    );

    // Verify reservation existence and ownership
    if (!existingReservation || existingReservation.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    // Only upcoming reservations can be modified
    if (existingReservation.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Only upcoming reservations can be modified.",
      });
    }

    // Check whether the original stay has already started
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (existingReservation.checkIn <= today) {
      return res.status(400).json({
        success: false,
        message: "Reservations can only be modified before the check-in date.",
      });
    }

    const { roomId, checkIn, checkOut, guests } = req.body || {};

    // Validate selected room
    const room = await roomRepository.findRoomById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found.",
      });
    }

    // Validate guest capacity
    const capacityValidation = validateGuestCapacity(room, guests);

    if (!capacityValidation.valid) {
      return res.status(400).json({
        success: false,
        message: capacityValidation.message,
      });
    }

    // Validate reservation dates
    const dateValidation = validateReservationDates(checkIn, checkOut);

    if (!dateValidation.valid) {
      return res.status(400).json({
        success: false,
        message: dateValidation.message,
      });
    }

    // Validate guest information
    const informationValidation = validateReservationInformation(req.body);

    if (!informationValidation.valid) {
      return res.status(400).json({
        success: false,
        message: informationValidation.message,
      });
    }

    // Check availability without counting the current reservation
    const availability = await calculateRoomAvailability(
      room,
      checkIn,
      checkOut,
      existingReservation.id,
    );

    if (!availability.isAvailable) {
      return res.status(409).json({
        success: false,
        message: "Room is fully booked for your selected dates.",
      });
    }

    // Recalculate reservation total
    const nights = dateValidation.nights;
    const totalAmount = nights * room.pricePerNight;

    // Update reservation details
    const updatedReservation = await reservationRepository.updateReservation(
      existingReservation.id,
      {
        roomId: room.id,
        roomName: room.name,
        pricePerNight: room.pricePerNight,
        checkIn,
        checkOut,
        guests,
        nights,
        totalAmount,
        guestInfo: informationValidation.guestInfo,
        termsAccepted: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Reservation updated successfully.",
      reservation: updatedReservation,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE: Cancel an existing personal reservation
const cancelReservation = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    // Retrieve existing reservation
    const existingReservation = await reservationRepository.findReservationById(
      req.params.id,
    );

    // Verify reservation existence and ownership
    if (!existingReservation || existingReservation.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    // Only upcoming reservations can be cancelled
    if (existingReservation.status !== "upcoming") {
      return res.status(400).json({
        success: false,
        message: "Only upcoming reservations can be cancelled.",
      });
    }

    // Check cancellation eligibility
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (existingReservation.checkIn <= today) {
      return res.status(400).json({
        success: false,
        message: "Reservations can only be cancelled before the check-in date.",
      });
    }

    // Update reservation status
    const cancelledReservation = await reservationRepository.updateReservation(
      existingReservation.id,
      {
        status: "cancelled",
        cancelledAt: new Date().toISOString(),
      },
    );

    return res.status(200).json({
      success: true,
      message: "Reservation cancelled successfully.",
      reservation: cancelledReservation,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: Remove a cancelled personal reservation
const deleteReservation = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    // Retrieve existing reservation
    const existingReservation = await reservationRepository.findReservationById(
      req.params.id,
    );

    // Verify reservation existence and ownership
    if (!existingReservation || existingReservation.userId !== userId) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    // Only cancelled reservations can be deleted
    if (existingReservation.status !== "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Only cancelled reservations can be deleted.",
      });
    }

    // Permanently delete the reservation record
    const deletedReservation = await reservationRepository.deleteReservation(
      existingReservation.id,
    );

    if (!deletedReservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reservation deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation: (req, res, next) =>
    withReservationLock(() => createReservation(req, res, next)),

  getMyReservations,

  getReservationById,

  updateReservation: (req, res, next) =>
    withReservationLock(() => updateReservation(req, res, next)),

  cancelReservation: (req, res, next) =>
    withReservationLock(() => cancelReservation(req, res, next)),

  deleteReservation: (req, res, next) =>
    withReservationLock(() => deleteReservation(req, res, next)),
};
