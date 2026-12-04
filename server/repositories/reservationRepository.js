const { randomUUID } = require("crypto");
const reservations = require("../data/reservations");

// CREATE: Store a new reservation
const createReservation = async (reservationData) => {
  const newReservation = {
    ...reservationData,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  reservations.push(newReservation);

  return newReservation;
};

// READ: Retrieve all reservations belonging to a user
const findReservationsByUserId = async (userId) => {
  return reservations.filter((reservation) => reservation.userId === userId);
};

// READ: Retrieve a specific reservation by ID
const findReservationById = async (id) => {
  return reservations.find((reservation) => reservation.id === id) || null;
};

// READ: Find a reservation by booking reference
const findReservationByReference = async (bookingReference) => {
  return (
    reservations.find(
      (reservation) => reservation.bookingReference === bookingReference,
    ) || null
  );
};

// UPDATE: Modify an existing reservation
const updateReservation = async (id, reservationData) => {
  const reservation = await findReservationById(id);

  if (!reservation) {
    return null;
  }

  Object.assign(reservation, reservationData, {
    updatedAt: new Date().toISOString(),
  });

  return reservation;
};

// DELETE: Remove an existing reservation
const deleteReservation = async (id) => {
  const index = reservations.findIndex((reservation) => reservation.id === id);

  if (index === -1) {
    return null;
  }

  const [deletedReservation] = reservations.splice(index, 1);

  return deletedReservation;
};

// Retrieve overlapping active reservations
const findOverlappingReservations = async (
  roomId,
  checkIn,
  checkOut,
  excludeReservationId = null,
) => {
  return reservations.filter((reservation) => {
    return (
      reservation.roomId === roomId &&
      reservation.id !== excludeReservationId &&
      reservation.status === "upcoming" &&
      reservation.checkIn < checkOut &&
      reservation.checkOut > checkIn
    );
  });
};

module.exports = {
  createReservation,
  findReservationsByUserId,
  findReservationById,
  findReservationByReference,
  updateReservation,
  deleteReservation,
  findOverlappingReservations,
};
