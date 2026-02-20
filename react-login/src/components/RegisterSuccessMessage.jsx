/**
 * RegisterSuccessMessage.jsx
 * Displayed after a user successfully creates an account.
 * JWT is already saved at this point — the user is signed in immediately.
 *
 * Props:
 *  - name       {string}   — the new user's name for a personal greeting
 *  - onNavigate {function} — lets the user navigate to the login page
 */

const RegisterSuccessMessage = ({ name, onNavigate }) => {
  return (
    <div className="card">
      <div className="success-icon" aria-hidden="true">✓</div>
      <h2 className="card-title">Account created!</h2>
      <p className="card-subtitle">
        Welcome, <strong>{name}</strong>. Your account is ready.
      </p>
      <p className="success-note">
        Your JWT token has been saved — you are now signed in and can access
        protected routes.
      </p>

      {/*
        Navigate to login page. In a real app this would be a redirect to a dashboard.
        Using onNavigate keeps this component decoupled from the routing system.
      */}
      <button
        type="button"
        className="btn-submit"
        style={{ marginTop: "1.25rem" }}
        onClick={() => onNavigate("login")}
      >
        Go to Sign In
      </button>
    </div>
  );
};

export default RegisterSuccessMessage;