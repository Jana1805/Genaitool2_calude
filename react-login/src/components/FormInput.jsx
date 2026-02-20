/**
 * FormInput.jsx
 * A reusable, accessible labeled input component.
 * Renders a <label>, <input>, and an optional inline error message.
 *
 * Props:
 *  - id         {string}   — links <label htmlFor> to <input id> for accessibility
 *  - name       {string}   — field name used by handleChange to update state
 *  - label      {string}   — visible label text
 *  - type       {string}   — input type ("text", "email", "password")
 *  - value      {string}   — controlled value from parent state
 *  - onChange   {function} — change handler from the custom hook
 *  - error      {string}   — validation error message (empty/null = no error shown)
 *  - disabled   {boolean}  — disables input during loading
 */

const FormInput = ({ id, name, label, type = "text", value, onChange, error, disabled }) => {
  return (
    <div className="form-group">
      {/* htmlFor links this label to the input — clicking label focuses input */}
      <label htmlFor={id} className="form-label">
        {label}
      </label>

      <input
        id={id}
        name={name}          // used by handleChange: e.target.name
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        autoComplete={type === "password" ? "current-password" : "email"}
        className={`form-input ${error ? "input-error" : ""}`}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
      />

      {/* Only render the error element if there is an error message */}
      {error && (
        <span id={`${id}-error`} className="error-text" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default FormInput;