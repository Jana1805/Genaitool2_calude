const User = require("../models/User");
const AppError = require("../utils/AppError");
const { verifyToken } = require("../utils/jwtHelper");

// ─── Protect: Verify JWT and attach user to request ──────────────────────────
/**
 * Middleware that guards private routes.
 * Accepts the token from the Authorization header OR an httpOnly cookie.
 */
exports.protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check Authorization header (Bearer token — for API clients, mobile apps)
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    // 2. Fall back to httpOnly cookie (for browser-based clients)
    else if (req.cookies?.jwt) {
      token = req.cookies.jwt;
    }

    if (!token || token === "loggedout") {
      return next(new AppError("You are not logged in. Please log in to access this resource.", 401));
    }

    // 3. Verify token signature and expiry
    const decoded = verifyToken(token);

    // 4. Confirm the user still exists (e.g., account not deleted after token issue)
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      return next(new AppError("The account associated with this token no longer exists.", 401));
    }

    // 5. Check if the password was changed after the token was issued
    if (currentUser.passwordChangedAfter(decoded.iat)) {
      return next(new AppError("Your password was recently changed. Please log in again.", 401));
    }

    // 6. Attach user to request for downstream handlers
    req.user = currentUser;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token. Please log in again.", 401));
    }
    if (err.name === "TokenExpiredError") {
      return next(new AppError("Your session has expired. Please log in again.", 401));
    }
    next(err);
  }
};

// ─── Restrict To: Role-based access control ───────────────────────────────────
/**
 * Factory middleware that restricts access to specific roles.
 * Usage: restrictTo("admin", "moderator")
 */
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action.", 403)
      );
    }
    next();
  };
};