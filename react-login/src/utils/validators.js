/**
 * validators.js
 * Pure functions for form field validation.
 * Kept separate so they can be tested independently and reused across forms.
 */

/**
 * Validates a display name.
 * @param {string} name
 * @returns {string|null}
 */
export const validateName = (name) => {
  if (!name || name.trim() === "") {
    return "Full name is required.";
  }
  if (name.trim().length < 2) {
    return "Name must be at least 2 characters.";
  }
  if (name.trim().length > 50) {
    return "Name cannot exceed 50 characters.";
  }
  return null;
};

/**
 * Validates an email address.
 * Returns an error string if invalid, or null if valid.
 *
 * @param {string} email
 * @returns {string|null}
 */
export const validateEmail = (email) => {
  if (!email || email.trim() === "") {
    return "Email is required.";
  }

  // RFC-5321 simplified regex — covers the vast majority of real addresses
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return "Please enter a valid email address.";
  }

  return null; // null means "no error"
};

/**
 * Validates a password.
 * Returns an error string if invalid, or null if valid.
 *
 * @param {string} password
 * @returns {string|null}
 */
export const validatePassword = (password) => {
  if (!password || password === "") {
    return "Password is required.";
  }

  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }

  return null;
};

/**
 * Validates that the confirm password matches the original password.
 * @param {string} confirmPassword
 * @param {string} password — the original password to compare against
 * @returns {string|null}
 */
export const validateConfirmPassword = (confirmPassword, password) => {
  if (!confirmPassword || confirmPassword === "") {
    return "Please confirm your password.";
  }
  if (confirmPassword !== password) {
    return "Passwords do not match.";
  }
  return null;
};

/**
 * Validates the entire login form at once.
 * Returns an object whose keys are field names and values are error strings.
 * An empty object means the form is valid.
 *
 * @param {{ email: string, password: string }} fields
 * @returns {{ email?: string, password?: string }}
 */
export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  return errors; // empty object = valid form
};

/**
 * Validates the entire register form at once.
 * Returns an object of field-name → error-string pairs.
 * An empty object means the form is valid and ready to submit.
 *
 * @param {{ name: string, email: string, password: string, confirmPassword: string }} fields
 * @returns {{ name?: string, email?: string, password?: string, confirmPassword?: string }}
 */
export const validateRegisterForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};

  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  // Only check confirm-password match if password itself is valid —
  // avoids showing two errors ("too short" + "doesn't match") at once.
  if (!passwordError) {
    const confirmError = validateConfirmPassword(confirmPassword, password);
    if (confirmError) errors.confirmPassword = confirmError;
  }

  return errors;
};