const MAX_RESERVATION_NIGHTS = 30;
const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;

// Validate date format and calendar date
const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

// Validate reservation dates
const validateReservationDates = (checkIn, checkOut) => {
  // Validate date format and calendar dates
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
    return {
      valid: false,
      message: "Please provide valid check-in and check-out dates.",
    };
  }

  // Get current date using the hotel's timezone
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  // Prevent reservations in the past
  if (checkIn < today) {
    return {
      valid: false,
      message: "Check-in date cannot be in the past.",
    };
  }

  // Ensure check-out is after check-in
  if (checkOut <= checkIn) {
    return {
      valid: false,
      message: "Check-out date must be after the check-in date.",
    };
  }

  // Calculate reservation duration
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);

  const nights = (end - start) / MILLISECONDS_PER_DAY;

  // Validate minimum reservation duration
  if (!Number.isInteger(nights) || nights < 1) {
    return {
      valid: false,
      message: "Reservation must be at least one night.",
    };
  }

  // Validate maximum reservation duration
  if (nights > MAX_RESERVATION_NIGHTS) {
    return {
      valid: false,
      message: "Reservation must not exceed 30 nights.",
    };
  }

  // Return validated reservation duration
  return {
    valid: true,
    nights,
  };
};

module.exports = {
  validateReservationDates,
};
