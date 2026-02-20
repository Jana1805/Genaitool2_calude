/**
 * Custom operational error class.
 * Distinguishes between expected app errors (validation, auth)
 * and unexpected programming errors (bugs, crashes).
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = String(statusCode).startsWith("4") ? "fail" : "error";
    this.isOperational = true; // Flag for safe error exposure to clients

    // Capture stack trace, excluding this constructor from it
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;