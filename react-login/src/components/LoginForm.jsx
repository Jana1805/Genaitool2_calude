/**
 * LoginForm.jsx
 * Presentational component — renders the login UI.
 * Contains ZERO business logic. All state and behaviour lives in useLoginForm.
 *
 * Props:
 *  - onNavigate {function} — called with "register" to switch to the signup page.
 *                            Provided by App.jsx.
 */

import useLoginForm from "../hooks/useLoginForm";
import FormInput from "./FormInput";
import SuccessMessage from "./SuccessMessage";

// onNavigate is injected by App.jsx — lets this component trigger page switches
// without knowing anything about the routing system above it.
const LoginForm = ({ onNavigate }) => {
  const {
    fields,
    fieldErrors,
    apiError,
    isLoading,
    isSuccess,
    handleChange,
    handleSubmit,
  } = useLoginForm();

  // Swap the form for a success screen once the API call succeeds
  if (isSuccess) {
    return <SuccessMessage email={fields.email} />;
  }

  return (
    <div className="card">
      <h1 className="card-title">Sign In</h1>
      <p className="card-subtitle">Welcome back — enter your credentials to continue</p>

      {/* Server-level error (wrong password, account locked, etc.) */}
      {apiError && (
        <div className="alert alert-error" role="alert">
          {apiError}
        </div>
      )}

      {/* noValidate suppresses browser popups so our styled errors show instead */}
      <form onSubmit={handleSubmit} noValidate>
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

        {/* Button text changes during the API call to signal loading */}
        <button
          type="submit"
          className="btn-submit"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading ? "Signing in…" : "Sign In"}
        </button>
      </form>

      {/*
        Navigation link to the register page.
        Uses a <button> styled as a link — avoids a full page reload
        that an <a href> would cause without a router.
      */}
      <p className="form-footer">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          className="link-btn"
          onClick={() => onNavigate("register")}
        >
          Create one
        </button>
      </p>
    </div>
  );
};

export default LoginForm;