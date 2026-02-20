/**
 * authService.js
 * All HTTP calls related to authentication live here.
 * Components never call axios directly — they go through this service.
 * This makes it trivial to swap the HTTP library or mock calls in tests.
 */

import axios from "axios";

// Create a dedicated axios instance with base URL and default headers.
// BASE_URL reads from the Vite environment variable defined in .env.
// Falls back to "/api" which the Vite dev-server proxy will forward to the backend.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // Abort request if backend doesn't respond within 10 seconds
});

// ─── Response Interceptor ─────────────────────────────────────────────────────
// Intercepts every error response and normalises it into a plain string.
// This way, components always receive a human-readable message — never a raw
// axios error object with nested properties.
apiClient.interceptors.response.use(
  (response) => response, // pass successful responses through unchanged

  (error) => {
    // Server responded with a non-2xx status (e.g. 401, 422, 500)
    if (error.response) {
      const serverMessage =
        error.response.data?.message || // our backend uses { message }
        error.response.data?.error ||   // alternative field name
        `Server error (${error.response.status})`;

      return Promise.reject(new Error(serverMessage));
    }

    // Request was made but no response received (network down, backend offline)
    if (error.request) {
      return Promise.reject(
        new Error("Cannot reach the server. Check your connection or try again later.")
      );
    }

    // Something went wrong while setting up the request (code bug)
    return Promise.reject(new Error("Unexpected error. Please try again."));
  }
);

// ─── Auth API Calls ───────────────────────────────────────────────────────────

/**
 * Sends login credentials to the backend.
 * Returns the full response data on success (which includes the JWT token).
 * Throws a normalised Error on failure (handled by the interceptor above).
 *
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ token: string, data: { user: object } }>}
 */
export const loginUser = async ({ email, password }) => {
  const response = await apiClient.post("/auth/login", { email, password });
  return response.data; // { success, token, data: { user } }
};

/**
 * Sends new user details to the backend registration endpoint.
 * Returns the full response data on success (which includes the JWT token).
 * Throws a normalised Error on failure (handled by the interceptor above).
 *
 * @param {{ name: string, email: string, password: string }} userData
 * @returns {Promise<{ token: string, data: { user: object } }>}
 */
export const registerUser = async ({ name, email, password }) => {
  // confirmPassword is intentionally not sent to the backend —
  // it's a frontend-only UX check. The backend doesn't need it.
  const response = await apiClient.post("/auth/register", { name, email, password });
  return response.data; // { success, token, data: { user } }
};