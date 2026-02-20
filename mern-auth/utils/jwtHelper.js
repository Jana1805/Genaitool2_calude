const jwt = require("jsonwebtoken");

/**
 * Signs a JWT token with the user's ID as the payload.
 * Expiry and secret are pulled from environment variables.
 */
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

/**
 * Verifies a JWT token and returns the decoded payload.
 * Throws a JsonWebTokenError or TokenExpiredError on failure.
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Creates a token, attaches it to an HTTP-only cookie,
 * and sends the JSON response — all in one place.
 */
const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);

  const cookieOptions = {
    expires: new Date(
      Date.now() + (parseInt(process.env.JWT_COOKIE_EXPIRES_IN) || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,                          // Prevents XSS access via JS
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    sameSite: "strict",                      // CSRF protection
  };

  res.cookie("jwt", token, cookieOptions);

  res.status(statusCode).json({
    success: true,
    token,
    data: { user },
  });
};

module.exports = { signToken, verifyToken, sendTokenResponse };