const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 30;
const MAX_SPECIAL_REQUESTS_LENGTH = 500;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[\d\s()-]+$/;

// Validate request body
const isValidBody = (data) => {
  return data !== null && typeof data === "object" && !Array.isArray(data);
};

// Validate guest information and reservation requirements
const validateReservationInformation = (data) => {
  if (!isValidBody(data)) {
    return {
      valid: false,
      message: "Invalid request body.",
    };
  }

  const { fullName, email, phone, specialRequests, termsAccepted } = data;

  // Validate full name
  if (typeof fullName !== "string" || !fullName.trim()) {
    return {
      valid: false,
      message: "Please enter your full name.",
    };
  }

  const normalizedName = fullName.trim();

  if (normalizedName.length > MAX_NAME_LENGTH) {
    return {
      valid: false,
      message: "Full name must not exceed 100 characters.",
    };
  }

  // Validate email address
  if (typeof email !== "string") {
    return {
      valid: false,
      message: "Please enter a valid email address.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (
    normalizedEmail.length > MAX_EMAIL_LENGTH ||
    !emailRegex.test(normalizedEmail)
  ) {
    return {
      valid: false,
      message: "Please enter a valid email address.",
    };
  }

  // Validate phone number
  if (typeof phone !== "string") {
    return {
      valid: false,
      message: "Please enter a valid phone number.",
    };
  }

  const normalizedPhone = phone.trim();
  const phoneDigits = normalizedPhone.replace(/\D/g, "");

  if (
    normalizedPhone.length > MAX_PHONE_LENGTH ||
    !phoneRegex.test(normalizedPhone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    return {
      valid: false,
      message: "Please enter a valid phone number.",
    };
  }

  // Validate optional special requests
  if (specialRequests !== undefined && typeof specialRequests !== "string") {
    return {
      valid: false,
      message: "Special requests must be provided as text.",
    };
  }

  const normalizedSpecialRequests = specialRequests?.trim() || "";

  if (normalizedSpecialRequests.length > MAX_SPECIAL_REQUESTS_LENGTH) {
    return {
      valid: false,
      message: "Special requests must not exceed 500 characters.",
    };
  }

  // Validate terms and conditions
  if (termsAccepted !== true) {
    return {
      valid: false,
      message: "Please accept the terms and conditions.",
    };
  }

  // Return validated reservation information
  return {
    valid: true,
    guestInfo: {
      fullName: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      specialRequests: normalizedSpecialRequests,
    },
    termsAccepted: true,
  };
};

module.exports = {
  validateReservationInformation,
};
