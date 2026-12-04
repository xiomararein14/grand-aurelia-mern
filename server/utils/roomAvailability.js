const reservationRepository = require("../repositories/reservationRepository");

// Calculate room availability for the entire requested stay
const calculateRoomAvailability = async (
  room,
  checkIn,
  checkOut,
  excludeReservationId = null,
) => {
  const overlappingReservations =
    await reservationRepository.findOverlappingReservations(
      room.id,
      checkIn,
      checkOut,
      excludeReservationId,
    );

  let minimumAvailable = room.totalRooms;

  const currentDate = new Date(`${checkIn}T00:00:00Z`);
  const endDate = new Date(`${checkOut}T00:00:00Z`);

  // Check availability for every night
  while (currentDate < endDate) {
    const date = currentDate.toISOString().slice(0, 10);

    const reservedRooms = overlappingReservations.filter(
      (reservation) =>
        reservation.checkIn <= date && reservation.checkOut > date,
    ).length;

    const availableRooms = Math.max(0, room.totalRooms - reservedRooms);

    minimumAvailable = Math.min(minimumAvailable, availableRooms);

    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }

  return {
    totalRooms: room.totalRooms,
    availableRooms: minimumAvailable,
    isAvailable: minimumAvailable > 0,
  };
};

module.exports = {
  calculateRoomAvailability,
};
