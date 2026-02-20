/**
 * storage.js
 * Thin wrappers around localStorage for JWT token management.
 * Centralising these calls means: if you ever switch from localStorage
 * to sessionStorage or a cookie, you only change one file.
 */

const TOKEN_KEY = "jwt_token";

/**
 * Saves the JWT token to localStorage.
 * @param {string} token
 */
export const saveToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * Retrieves the JWT token from localStorage.
 * Returns null if no token is stored.
 * @returns {string|null}
 */
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Removes the JWT token from localStorage (logout).
 */
export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * Returns true if a token is currently stored (user is logged in).
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return Boolean(getToken());
};