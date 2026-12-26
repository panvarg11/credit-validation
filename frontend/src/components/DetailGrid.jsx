export function DetailGrid({ items, columns = 3 }) {
  return (
    <dl className={`detail-grid detail-grid-${columns}`}>
      {items.map((item) => <div className="detail-item" key={item.label}>
        <dt>{item.label}</dt>
        <dd>{item.value || '—'}</dd>
      </div>)}
    </dl>
  );
}
