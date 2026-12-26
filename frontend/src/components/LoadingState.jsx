export default function LoadingState({ label = 'Cargando información…', compact = false }) {
  return (
    <div className={`loading-state ${compact ? 'loading-state-compact' : ''}`} role="status" aria-live="polite">
      <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
