const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 30;
const MAX_PASSWORD_BYTES = 72;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[\d\s()-]+$/;

// Validate request body
const isValidBody = (data) => {
  return data !== null && typeof data === "object" && !Array.isArray(data);
};

// Validate profile information
const validateProfileInformation = (data) => {
  if (!isValidBody(data)) {
    return {
      valid: false,
      message: "Invalid request body.",
    };
  }

  const { fullName, email, phone } = data;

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

  // Return validated profile information
  return {
    valid: true,
    profileData: {
      fullName: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
    },
  };
};

// Validate password change
const validatePasswordChange = (data) => {
  if (!isValidBody(data)) {
    return {
      valid: false,
      message: "Invalid request body.",
    };
  }

  const { currentPassword, newPassword, confirmPassword } = data;

  // Validate required password fields
  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    !currentPassword ||
    !newPassword ||
    !confirmPassword
  ) {
    return {
      valid: false,
      message: "Please complete all password fields.",
    };
  }

  // Validate current password length
  if (Buffer.byteLength(currentPassword, "utf8") > MAX_PASSWORD_BYTES) {
    return {
      valid: false,
      message: "Current password is incorrect.",
    };
  }

  // Validate new password
  if (
    newPassword.length < 8 ||
    Buffer.byteLength(newPassword, "utf8") > MAX_PASSWORD_BYTES
  ) {
    return {
      valid: false,
      message:
        "Password must have at least 8 characters and must not exceed 72 bytes.",
    };
  }

  // Validate password confirmation
  if (newPassword !== confirmPassword) {
    return {
      valid: false,
      message: "Passwords do not match.",
    };
  }

  // Prevent reuse of the current password
  if (currentPassword === newPassword) {
    return {
      valid: false,
      message: "New password must be different from your current password.",
    };
  }

  return {
    valid: true,
  };
};

module.exports = {
  validateProfileInformation,
  validatePasswordChange,
};
