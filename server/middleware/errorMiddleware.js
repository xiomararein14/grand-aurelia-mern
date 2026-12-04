// Handle requests to nonexistent API routes
const notFound = (req, res) => {
  return res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
};

// Handle application errors
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const errorStatus = err.statusCode || err.status;

  // Ensure that the HTTP error status is valid
  const statusCode =
    Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus <= 599
      ? errorStatus
      : 500;

  // Default safe error messages
  const errorMessages = {
    400: "Invalid request.",
    401: "Authentication is required.",
    403: "Access is forbidden.",
    404: "Requested resource not found.",
    409: "The request conflicts with an existing record.",
    413: "Request body is too large.",
    415: "Unsupported request format.",
    422: "The submitted information is invalid.",
    429: "Too many requests. Please try again later.",
  };

  let message =
    errorMessages[statusCode] || "An internal server error occurred.";

  // Handle malformed JSON
  if (err.type === "entity.parse.failed") {
    message = "Invalid JSON request body.";
  }

  // Preserve approved application conflict messages
  const allowedConflictMessages = [
    "Email address is already registered.",
    "Your account credentials have changed. Please log in again.",
  ];

  if (statusCode === 409 && allowedConflictMessages.includes(err.message)) {
    message = err.message;
  }

  // Log server errors without exposing sensitive request data
  if (statusCode >= 500) {
    console.error(`[Server Error] ${req.method} - HTTP ${statusCode}`);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
