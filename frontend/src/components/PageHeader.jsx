export default function PageHeader({ eyebrow, title, description, children, titleLevel = 1, titleId }) {
  const Title = `h${titleLevel}`;
  return (
    <header className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Title id={titleId}>{title}</Title>
        {description && <p className="page-description">{description}</p>}
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </header>
  );
}
