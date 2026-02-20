/**
 * RegisterForm.jsx
 * Presentational component — renders the registration UI.
 * Contains ZERO business logic. All state and behaviour lives in useRegisterForm.
 *
 * Props:
 *  - onNavigate {function} — called with "login" to switch back to the login page.
 *                            Provided by App.jsx.
 */

import useRegisterForm from "../hooks/useRegisterForm";
import FormInput from "./FormInput";
import RegisterSuccessMessage from "./RegisterSuccessMessage";

const RegisterForm = ({ onNavigate }) => {
  const {
    fields,
    fieldErrors,
    apiError,
    isLoading,
    isSuccess,
    handleChange,
    handleSubmit,
  } = useRegisterForm();

  // Replace the form with a success screen once registration completes
  if (isSuccess) {
    return (
      <RegisterSuccessMessage
        name={fields.name}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="card">
      <h1 className="card-title">Create Account</h1>
      <p className="card-subtitle">Fill in your details to get started</p>

      {/*
        Server-level error banner.
        Common cases: duplicate email ("already registered"), server down.
        Field-level errors appear inline beneath each input.
      */}
      {apiError && (
        <div className="alert alert-error" role="alert">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>

        {/* Full name */}
        <FormInput
          id="name"
          name="name"
          label="Full Name"
          type="text"
          value={fields.name}
          onChange={handleChange}
          error={fieldErrors.name}
          disabled={isLoading}
        />

        {/* Email address */}
        <FormInput
          id="email"
          name="email"
          label="Email Address"
          type="email"
          value={fields.email}
          onChange={handleChange}
          error={fieldErrors.email}
          disabled={isLoading}
        />

        {/* Password */}
        <FormInput
          id="password"
          name="password"
          label="Password"
          type="password"
          value={fields.password}
          onChange={handleChange}
          error={fieldErrors.password}
          disabled={isLoading}
        />

        {/*
          Confirm password.
          This field is validated on the frontend only.
          The value is intentionally NOT sent to the backend.
        */}
        <FormInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm Password"
          type="password"
          value={fields.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
          disabled={isLoading}
        />

        <button
          type="submit"
          className="btn-submit"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading ? "Creating account…" : "Create Account"}
        </button>
      </form>

      {/*
        Link back to the login page.
        <button> styled as a text link to avoid a page reload.
      */}
      <p className="form-footer">
        Already have an account?{" "}
        <button
          type="button"
          className="link-btn"
          onClick={() => onNavigate("login")}
        >
          Sign in
        </button>
      </p>
    </div>
  );
};

export default RegisterForm;