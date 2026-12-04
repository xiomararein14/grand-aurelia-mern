// Validate the number of guests
const validateGuestCapacity = (room, guests) => {
  if (!Number.isInteger(guests) || guests < 1) {
    return {
      valid: false,
      message: "Number of guests must be a positive whole number.",
    };
  }

  if (guests > room.maxGuests) {
    return {
      valid: false,
      message: `${room.name} can only accommodate up to ${room.maxGuests} guests.`,
    };
  }

  return {
    valid: true,
  };
};

module.exports = {
  validateGuestCapacity,
};
