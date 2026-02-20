/**
 * useLoginForm.js
 * Custom hook that owns ALL login form state and logic.
 * By extracting this into a hook, the LoginForm component becomes a
 * pure presentational component — it only renders, never thinks.
 *
 * Responsibilities:
 *  - Track field values (email, password)
 *  - Run client-side validation on submit
 *  - Call the auth service and handle the response
 *  - Expose loading / error / success state to the component
 */

import { useState } from "react";
import { validateLoginForm } from "../utils/validators";
import { saveToken } from "../utils/storage";
import { loginUser } from "../services/authService";

const useLoginForm = () => {
  // ─── Form Field State ───────────────────────────────────────────────────────
  const [fields, setFields] = useState({ email: "", password: "" });

  // ─── Validation Error State ─────────────────────────────────────────────────
  // Object whose keys match field names: { email: "...", password: "..." }
  const [fieldErrors, setFieldErrors] = useState({});

  // ─── API/Network Error State ────────────────────────────────────────────────
  // A single string for errors that come from the server (e.g. wrong credentials)
  const [apiError, setApiError] = useState(null);

  // ─── Async State ────────────────────────────────────────────────────────────
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  /**
   * Generic change handler for any input field.
   * Uses the input's `name` attribute to update the correct field.
   * Also clears the error for that field as the user starts typing —
   * so red error messages disappear immediately on correction.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Update the field value
    setFields((prev) => ({ ...prev, [name]: value }));

    // Clear the field-specific error so the user gets instant feedback
    setFieldErrors((prev) => ({ ...prev, [name]: null }));

    // Also clear any lingering API error when the user starts editing
    setApiError(null);
  };

  /**
   * Form submit handler.
   * 1. Prevents default browser form submission (page reload)
   * 2. Runs client-side validation — stops here if invalid
   * 3. Calls the auth service
   * 4. On success: saves JWT, sets success state
   * 5. On failure: displays the server error message
   *
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Step 1 — Run all validators at once before touching the network
    const errors = validateLoginForm(fields);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors); // Show inline errors under each field
      return;                  // Abort — do not call the API
    }

    // Step 2 — Clear stale errors and enter loading state
    setApiError(null);
    setFieldErrors({});
    setIsLoading(true);

    try {
      // Step 3 — Call backend via the service layer
      const data = await loginUser(fields);

      // Step 4 — Persist the JWT so the user stays logged in on page refresh
      saveToken(data.token);

      // Step 5 — Signal success to the component
      setIsSuccess(true);

    } catch (err) {
      // The axios interceptor already normalised this into a plain Error object
      setApiError(err.message);
    } finally {
      // Always exit loading state regardless of outcome
      setIsLoading(false);
    }
  };

  // Expose only what the component needs — nothing internal leaks out
  return {
    fields,
    fieldErrors,
    apiError,
    isLoading,
    isSuccess,
    handleChange,
    handleSubmit,
  };
};

export default useLoginForm;