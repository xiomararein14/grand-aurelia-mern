const { randomBytes } = require("crypto");

const reservationRepository = require("../repositories/reservationRepository");

// Generate a unique booking reference
const generateBookingReference = async () => {
  const year = new Date().getFullYear();

  let bookingReference;
  let existingReservation;

  do {
    const randomCode = randomBytes(4).toString("hex").toUpperCase();

    bookingReference = `GA-${year}-${randomCode}`;

    existingReservation =
      await reservationRepository.findReservationByReference(bookingReference);
  } while (existingReservation);

  return bookingReference;
};

module.exports = {
  generateBookingReference,
};
