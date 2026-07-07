// middleware/errorHandler.js
//
// A tiny custom error class + a centralized error-handling middleware.
// Instead of writing try/catch + res.status(...).json(...) in every single
// controller function, controllers can just call next(new AppError(...))
// and this middleware formats the final response consistently.

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Express recognizes this as error-handling middleware because it takes
// FOUR arguments (err, req, res, next). It must be registered last in
// server.js, after all routes.
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong on the server";

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}

module.exports = { AppError, errorHandler };
