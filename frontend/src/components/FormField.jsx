export default function FormField({ id, label, error, hint, required = false, className = '', children }) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={`form-field ${className}`.trim()}>
      <label className="form-label" htmlFor={id}>
        {label}{required && <span className="required-mark" aria-hidden="true"> *</span>}
      </label>
      {typeof children === 'function' ? children({ errorId }) : children}
      {hint && !error && <div className="form-text">{hint}</div>}
      {error && <div className="invalid-feedback d-block" id={errorId}>{error}</div>}
    </div>
  );
}
