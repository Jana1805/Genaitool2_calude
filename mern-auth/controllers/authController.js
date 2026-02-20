const User = require("../models/User");
const AppError = require("../utils/AppError");
const { sendTokenResponse } = require("../utils/jwtHelper");

// ─── Register ─────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/register
 * Creates a new user. Password is hashed via the pre-save hook in the model.
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check for duplicate email manually for a friendlier error message
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError("An account with this email already exists.", 409));
    }

    const user = await User.create({ name, email, password });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    // Handle Mongoose validation errors (e.g., missing fields)
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return next(new AppError(messages.join(". "), 400));
    }
    next(err);
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/login
 * Validates credentials and returns a JWT.
 * Uses a single vague error message to prevent user enumeration attacks.
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError("Email and password are required.", 400));
    }

    // Explicitly select password since the model excludes it by default
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError("Invalid email or password.", 401));
    }

    if (!user.isActive) {
      return next(new AppError("Your account has been deactivated. Please contact support.", 403));
    }

    // Record login timestamp
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
/**
 * POST /api/auth/logout
 * Clears the JWT cookie by replacing it with an expired dummy value.
 */
exports.logout = (req, res) => {
  res.cookie("jwt", "loggedout", {
    expires: new Date(Date.now() + 5 * 1000), // Expires in 5 seconds
    httpOnly: true,
    sameSite: "strict",
  });

  res.status(200).json({ success: true, message: "Logged out successfully." });
};

// ─── Get Current User ─────────────────────────────────────────────────────────
/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 * Relies on the protect middleware having already set req.user.
 */
exports.getMe = (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
};

// ─── Update Password ──────────────────────────────────────────────────────────
/**
 * PATCH /api/auth/update-password
 * Allows an authenticated user to change their password.
 * Requires current password confirmation for security.
 */
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new AppError("Please provide your current and new password.", 400));
    }

    if (newPassword.length < 8) {
      return next(new AppError("New password must be at least 8 characters.", 400));
    }

    // Re-fetch user with password for comparison
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.comparePassword(currentPassword))) {
      return next(new AppError("Your current password is incorrect.", 401));
    }

    user.password = newPassword; // Pre-save hook will re-hash automatically
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};