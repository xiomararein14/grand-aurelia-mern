const userRepository = require("../repositories/userRepository");

// Destroy an invalid session and clear its cookie
const invalidateSession = (req, res, next, message) => {
  return req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("grand_aurelia.sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(401).json({
      success: false,
      message,
    });
  });
};

const requireAuth = async (req, res, next) => {
  try {
    // Check if the user is authenticated
    if (!req.session || !req.session.userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to continue.",
      });
    }

    // Check if the session has expired
    if (
      !Number.isFinite(req.session.expiresAt) ||
      Date.now() >= req.session.expiresAt
    ) {
      return invalidateSession(
        req,
        res,
        next,
        "Your session has expired. Please log in again.",
      );
    }

    // Verify that the user account still exists
    const user = await userRepository.findUserById(req.session.userId);

    if (!user) {
      return invalidateSession(
        req,
        res,
        next,
        "User account not found. Please log in again.",
      );
    }

    // Verify the authentication version
    if (req.session.authVersion !== (user.authVersion ?? 1)) {
      return invalidateSession(
        req,
        res,
        next,
        "Your session is no longer valid. Please log in again.",
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { requireAuth };
