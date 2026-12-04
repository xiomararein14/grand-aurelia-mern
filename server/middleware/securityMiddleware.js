const { rateLimit } = require("express-rate-limit");

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many unsuccessful attempts. Please try again in 15 minutes.",
  },
});

// Registration rate limiter
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later.",
  },
});

// Cross-origin request protection
const verifyRequestOrigin = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  const fetchSite = req.get("sec-fetch-site");

  if (
    fetchSite === "cross-site" ||
    (origin && origin !== process.env.CLIENT_URL)
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  // Require an approved origin for browser session requests
  if (
    process.env.NODE_ENV === "production" &&
    origin !== process.env.CLIENT_URL
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin could not be verified.",
    });
  }

  next();
};

module.exports = {
  apiLimiter,
  authLimiter,
  registerLimiter,
  verifyRequestOrigin,
};
