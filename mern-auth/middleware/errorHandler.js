const AppError = require("../utils/AppError");

// ─── Global Error Handler ─────────────────────────────────────────────────────
/**
 * Central Express error-handling middleware (4 arguments = error handler).
 * Distinguishes operational errors (safe to expose) from programming bugs.
 */
module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    // In development, send the full error stack for debugging
    return res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      stack: err.stack,
      error: err,
    });
  }

  // ── Production: sanitize error responses ──

  // Handle specific Mongoose / JWT errors by converting to AppError
  if (err.name === "CastError") {
    err = new AppError(`Invalid ${err.path}: ${err.value}.`, 400);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    err = new AppError(`Duplicate value for field: "${field}". Please use a different value.`, 409);
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    err = new AppError(messages.join(". "), 400);
  }

  // Send safe message for known operational errors
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
    });
  }

  // For unknown errors, log internally and send a generic message
  console.error("UNEXPECTED ERROR 💥", err);
  return res.status(500).json({
    success: false,
    status: "error",
    message: "Something went wrong. Please try again later.",
  });
};