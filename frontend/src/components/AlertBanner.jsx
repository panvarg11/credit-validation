export default function AlertBanner({ children, variant = 'info', onClose, className = '' }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${variant} d-flex align-items-start justify-content-between gap-3 ${className}`.trim()} role={variant === 'danger' ? 'alert' : 'status'}>
      <div>{children}</div>
      {onClose && <button className="btn-close" type="button" aria-label="Cerrar mensaje" onClick={onClose} />}
    </div>
  );
}
