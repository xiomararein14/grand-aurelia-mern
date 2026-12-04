const bcrypt = require("bcryptjs");
const userRepository = require("../repositories/userRepository");

const {
  validateProfileInformation,
  validatePasswordChange,
} = require("../utils/profileValidator");

// Retrieve user profile
const getProfile = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      profile: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    const validation = validateProfileInformation(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { fullName, email, phone } = validation.profileData;

    const existingUser = await userRepository.findUserByEmail(email);

    if (existingUser && existingUser.id !== userId) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered.",
      });
    }

    const updatedUser = await userRepository.updateUser(userId, {
      fullName,
      email,
      phone,
    });

    if (!updatedUser) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      profile: {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Change account password
const changePassword = async (req, res, next) => {
  try {
    const userId = req.session.userId;

    const user = await userRepository.findUserById(userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    const validation = validatePasswordChange(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Capture authentication state before asynchronous operations
    const expectedPasswordHash = user.passwordHash;
    const expectedAuthVersion = user.authVersion ?? 1;

    // Reject requests using an outdated session
    if (req.session.authVersion !== expectedAuthVersion) {
      return res.status(401).json({
        success: false,
        message: "Your session is no longer valid. Please log in again.",
      });
    }

    // Verify the current password
    const isPasswordCorrect =
      Buffer.byteLength(currentPassword, "utf8") <= 72 &&
      (await bcrypt.compare(currentPassword, expectedPasswordHash));

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    // Hash the new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Update only if authentication state remains unchanged
    const updatedUser = await userRepository.updatePassword(
      userId,
      expectedPasswordHash,
      expectedAuthVersion,
      newPasswordHash,
    );

    if (!updatedUser) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    // Destroy the current session
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) return reject(error);
        resolve();
      });
    });

    // Clear the session cookie
    res.clearCookie("grand_aurelia.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
