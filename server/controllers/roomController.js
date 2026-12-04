const roomRepository = require("../repositories/roomRepository");

const { validateGuestCapacity } = require("../utils/roomValidator");

const { validateReservationDates } = require("../utils/dateValidator");

const { calculateRoomAvailability } = require("../utils/roomAvailability");

// Retrieve all active room types
const getAllRooms = async (req, res, next) => {
  try {
    const rooms = await roomRepository.findAllRooms();

    return res.status(200).json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve a specific room type
const getRoomById = async (req, res, next) => {
  try {
    const room = await roomRepository.findRoomById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found.",
      });
    }

    return res.status(200).json({
      success: true,
      room,
    });
  } catch (error) {
    next(error);
  }
};

// Check room availability
const checkRoomAvailability = async (req, res, next) => {
  try {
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

    // Calculate room availability
    const availability = await calculateRoomAvailability(
      room,
      checkIn,
      checkOut,
    );

    const nights = dateValidation.nights;
    const estimatedTotal = nights * room.pricePerNight;

    return res.status(200).json({
      success: true,
      message: availability.isAvailable
        ? "Room is available for your selected dates."
        : "Room is fully booked for your selected dates.",
      roomId: room.id,
      roomName: room.name,
      checkIn,
      checkOut,
      guests,
      nights,
      pricePerNight: room.pricePerNight,
      estimatedTotal,
      ...availability,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRooms,
  getRoomById,
  checkRoomAvailability,
};
