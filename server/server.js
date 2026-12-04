require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const session = require("express-session");

const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const {
  apiLimiter,
  verifyRequestOrigin,
} = require("./middleware/securityMiddleware");

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const profileRoutes = require("./routes/profileRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Validate environment configuration
if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is required.");
}

if (!process.env.CLIENT_URL) {
  throw new Error("CLIENT_URL is required.");
}

// Disable Express identification header
app.disable("x-powered-by");

// HTTP security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

// General API rate limiting
app.use("/api", apiLimiter);

// Cross-origin request protection
app.use("/api", verifyRequestOrigin);

// Request body size limits
app.use(
  express.json({
    limit: "16kb",
    strict: true,
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "16kb",
    parameterLimit: 50,
  }),
);

// Session configuration
app.use(
  session({
    name: "grand_aurelia.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: false,
    unset: "destroy",
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: null,
    },
  }),
);

// API health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Grand Aurelia Hotel API is running.",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/profile", profileRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log("Grand Aurelia Hotel backend is running.");
  console.log(`Server: http://localhost:${PORT}`);
});

// Handle server startup errors
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`);
  } else {
    console.error("Server error:", error.message);
  }

  process.exit(1);
});
