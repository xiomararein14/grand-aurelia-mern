const bcrypt = require("bcryptjs");
const userRepository = require("../repositories/userRepository");

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;

const NORMAL_SESSION_DURATION = 24 * 60 * 60 * 1000;
const REMEMBER_ME_DURATION = 7 * 24 * 60 * 60 * 1000;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate request body
const isValidBody = (body) => {
  return body !== null && typeof body === "object" && !Array.isArray(body);
};

// Register a new user
const register = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body.",
      });
    }

    const { fullName, email, password, confirmPassword, termsAccepted } =
      req.body;

    // Validate required fields
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof confirmPassword !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    // Validate full name length
    if (normalizedName.length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        success: false,
        message: "Full name must not exceed 100 characters.",
      });
    }

    // Validate email length and format
    if (
      normalizedEmail.length > MAX_EMAIL_LENGTH ||
      !emailRegex.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Validate password
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message:
          "Password must have at least 8 characters and must not exceed 72 bytes.",
      });
    }

    // Confirm password
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Validate terms and conditions
    if (termsAccepted !== true) {
      return res.status(400).json({
        success: false,
        message: "Please accept the terms and conditions.",
      });
    }

    // Check if email already exists
    const existingUser = await userRepository.findUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered.",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user account
    const user = await userRepository.createUser({
      fullName: normalizedName,
      email: normalizedEmail,
      passwordHash,
      phone: "",
      role: "user",
      termsAccepted: true,
      authVersion: 1,
    });

    // Return safe user information
    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Log in an existing user
const login = async (req, res, next) => {
  try {
    if (!isValidBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body.",
      });
    }

    const { email, password, rememberMe } = req.body;

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password.",
      });
    }

    // Validate Remember Me value
    if (rememberMe !== undefined && typeof rememberMe !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Remember Me must be a boolean value.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validate credential format
    if (
      normalizedEmail.length > MAX_EMAIL_LENGTH ||
      !emailRegex.test(normalizedEmail) ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Find registered user
    const user = await userRepository.findUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Capture authentication state before password verification
    const verifiedPasswordHash = user.passwordHash;
    const verifiedAuthVersion = user.authVersion ?? 1;

    // Verify credentials
    const isPasswordCorrect = await bcrypt.compare(
      password,
      verifiedPasswordHash,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Recheck authentication state
    const currentUser = await userRepository.findUserById(user.id);

    if (
      !currentUser ||
      currentUser.passwordHash !== verifiedPasswordHash ||
      (currentUser.authVersion ?? 1) !== verifiedAuthVersion
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Regenerate session for security
    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) return reject(error);
        resolve();
      });
    });

    // Determine session duration
    const sessionDuration =
      rememberMe === true ? REMEMBER_ME_DURATION : NORMAL_SESSION_DURATION;

    // Store authenticated user information
    req.session.userId = currentUser.id;
    req.session.authVersion = verifiedAuthVersion;
    req.session.expiresAt = Date.now() + sessionDuration;

    req.session.cookie.maxAge =
      rememberMe === true ? REMEMBER_ME_DURATION : null;

    // Save session
    await new Promise((resolve, reject) => {
      req.session.save((error) => {
        if (error) return reject(error);
        resolve();
      });
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: currentUser.id,
        fullName: currentUser.fullName,
        email: currentUser.email,
        phone: currentUser.phone,
        role: currentUser.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get the currently authenticated user
const getCurrentUser = async (req, res, next) => {
  try {
    const user = await userRepository.findUserById(req.session.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please log in again.",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Log out the authenticated user
const logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("grand_aurelia.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  });
};

module.exports = {
  register,
  login,
  getCurrentUser,
  logout,
};
