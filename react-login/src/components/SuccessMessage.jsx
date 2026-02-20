/**
 * SuccessMessage.jsx
 * Displayed after a successful login.
 * In a real app this would be replaced by a redirect (React Router's <Navigate>).
 *
 * Props:
 *  - email {string} — the email of the user who just logged in
 */

const SuccessMessage = ({ email }) => {
  return (
    <div className="card">
      <div className="success-icon" aria-hidden="true">✓</div>
      <h2 className="card-title">You're signed in</h2>
      <p className="card-subtitle">
        Welcome back, <strong>{email}</strong>.
      </p>
      <p className="success-note">
        Your JWT token has been saved. You can now access protected routes.
      </p>
    </div>
  );
};

export default SuccessMessage;