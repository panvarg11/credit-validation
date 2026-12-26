const labels = { ACTIVE: 'Activa', COMPLETED: 'Completada' };

export default function StatusBadge({ status }) {
  const active = status === 'ACTIVE';
  return <span className={`badge rounded-pill ${active ? 'text-bg-success-subtle status-active' : 'text-bg-secondary'}`}>{labels[status] || status}</span>;
}
