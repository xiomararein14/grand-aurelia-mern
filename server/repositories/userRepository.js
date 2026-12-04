const { randomUUID } = require("crypto");
const users = require("../data/users");

// Normalize email address
const normalizeEmail = (email) => {
  return email.trim().toLowerCase();
};

// Create duplicate email error
const createDuplicateEmailError = () => {
  const error = new Error("Email address is already registered.");

  error.statusCode = 409;

  return error;
};

// Create a new user
const createUser = async (userData) => {
  const normalizedEmail = normalizeEmail(userData.email);

  // Check email uniqueness immediately before saving
  const existingUser = users.find((user) => user.email === normalizedEmail);

  if (existingUser) {
    throw createDuplicateEmailError();
  }

  const timestamp = new Date().toISOString();

  const newUser = {
    id: randomUUID(),
    fullName: userData.fullName,
    email: normalizedEmail,
    passwordHash: userData.passwordHash,
    phone: userData.phone || "",
    role: "user",
    termsAccepted: userData.termsAccepted === true,
    authVersion: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  users.push(newUser);

  return newUser;
};

// Find user by email
const findUserByEmail = async (email) => {
  if (typeof email !== "string") {
    return null;
  }

  const normalizedEmail = normalizeEmail(email);

  return users.find((user) => user.email === normalizedEmail) || null;
};

// Find user by ID
const findUserById = async (id) => {
  return users.find((user) => user.id === id) || null;
};

// Update user profile information
const updateUser = async (id, userData) => {
  const user = users.find((item) => item.id === id);

  if (!user) {
    return null;
  }

  const updates = {};

  // Allow only supported profile fields
  if (typeof userData.fullName === "string") {
    updates.fullName = userData.fullName.trim();
  }

  if (typeof userData.email === "string") {
    const normalizedEmail = normalizeEmail(userData.email);

    const existingUser = users.find(
      (item) => item.email === normalizedEmail && item.id !== id,
    );

    if (existingUser) {
      throw createDuplicateEmailError();
    }

    updates.email = normalizedEmail;
  }

  if (typeof userData.phone === "string") {
    updates.phone = userData.phone.trim();
  }

  Object.assign(user, updates, {
    updatedAt: new Date().toISOString(),
  });

  return user;
};

// Update password only if authentication state is unchanged
const updatePassword = async (
  id,
  expectedPasswordHash,
  expectedAuthVersion,
  newPasswordHash,
) => {
  const user = users.find((item) => item.id === id);

  if (!user) {
    return null;
  }

  const currentAuthVersion = user.authVersion ?? 1;

  // Prevent conflicting simultaneous password changes
  if (
    user.passwordHash !== expectedPasswordHash ||
    currentAuthVersion !== expectedAuthVersion
  ) {
    const error = new Error(
      "Your account credentials have changed. Please log in again.",
    );

    error.statusCode = 409;

    throw error;
  }

  // Update password and invalidate previous sessions
  user.passwordHash = newPasswordHash;
  user.authVersion = currentAuthVersion + 1;
  user.updatedAt = new Date().toISOString();

  return user;
};

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  updateUser,
  updatePassword,
};
