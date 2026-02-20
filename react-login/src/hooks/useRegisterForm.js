/**
 * useRegisterForm.js
 * Custom hook that owns ALL register form state and logic.
 * Mirrors the structure of useLoginForm so the codebase stays consistent.
 *
 * Responsibilities:
 *  - Track field values (name, email, password, confirmPassword)
 *  - Run client-side validation on submit
 *  - Call the register service and handle the response
 *  - Expose loading / error / success state to RegisterForm component
 */

import { useState } from "react";
import { validateRegisterForm } from "../utils/validators";
import { saveToken } from "../utils/storage";
import { registerUser } from "../services/authService";

const useRegisterForm = () => {
  // ─── Form Field State ───────────────────────────────────────────────────────
  // Four fields: name, email, password, confirmPassword
  const [fields, setFields] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // ─── Validation Error State ─────────────────────────────────────────────────
  // Keys match field names so each error renders under the right input
  const [fieldErrors, setFieldErrors] = useState({});

  // ─── API/Network Error State ────────────────────────────────────────────────
  // Single string for server-returned errors (e.g. "Email already registered")
  const [apiError, setApiError] = useState(null);

  // ─── Async State ────────────────────────────────────────────────────────────
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  /**
   * Generic change handler wired to every input's onChange.
   * Uses e.target.name to identify which field to update.
   * Clears that field's error immediately so feedback feels responsive.
   *
   * Special case for confirmPassword:
   * If the user edits the password field after already typing in confirmPassword,
   * the confirmPassword error is also cleared to avoid a stale "don't match" message.
   *
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFields((prev) => ({ ...prev, [name]: value }));

    // Clear the error for the field being edited
    setFieldErrors((prev) => ({ ...prev, [name]: null }));

    // If password is edited, also clear confirmPassword error —
    // the old "don't match" message would be stale until the user re-submits.
    if (name === "password") {
      setFieldErrors((prev) => ({ ...prev, confirmPassword: null }));
    }

    // Clear any lingering API error when the user starts editing
    setApiError(null);
  };

  /**
   * Submit handler:
   * 1. Prevents page reload
   * 2. Runs all validators — stops if any fail
   * 3. Calls registerUser() from the service layer
   * 4. On success: saves JWT, sets success = true
   * 5. On failure: stores the server error message
   *
   * @param {React.FormEvent<HTMLFormElement>} e
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Step 1 — Client-side validation runs before any network call
    const errors = validateRegisterForm(fields);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return; // Abort — don't call the API with invalid data
    }

    // Step 2 — Clear stale state, begin loading
    setApiError(null);
    setFieldErrors({});
    setIsLoading(true);

    try {
      // Step 3 — Call backend via service layer (confirmPassword is NOT sent)
      const data = await registerUser(fields);

      // Step 4 — Persist JWT so the user is immediately logged in after signup
      saveToken(data.token);

      // Step 5 — Signal success to the component
      setIsSuccess(true);

    } catch (err) {
      // The axios interceptor already converted this to a plain Error with a message
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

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

export default useRegisterForm;