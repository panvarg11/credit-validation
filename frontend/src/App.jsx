import { useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import RecordsPage from './pages/RecordsPage';
import RecordDetailPage from './pages/RecordDetailPage';

function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <nav className="navbar navbar-expand-lg app-navbar" aria-label="Navegación principal">
        <div className="container app-container">
          <Link className="navbar-brand brand-lockup" to="/" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">CV</span>
            <span><strong>Credit Validation</strong><small>Proyecto académico CUN</small></span>
          </Link>
          <button className="navbar-toggler" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            <span className="navbar-toggler-icon" />
          </button>
          <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`}>
            <div className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/" end onClick={closeMenu}>Inicio</NavLink>
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/register" onClick={closeMenu}>Registro</NavLink>
              <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/records" onClick={closeMenu}>Personas y solicitudes</NavLink>
              <Link className="btn btn-primary nav-cta" to="/register?mode=application" onClick={closeMenu}>Nueva solicitud</Link>
            </div>
          </div>
        </div>
      </nav>

      <main id="main-content" className="container app-container app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/records" element={<RecordsPage />} />
          <Route path="/records/:entityType/:id" element={<RecordDetailPage />} />
          <Route path="*" element={<section className="empty-page"><p className="eyebrow">404</p><h1>No encontramos esta vista</h1><p>Revisa la dirección o vuelve al inicio.</p><Link className="btn btn-primary" to="/">Ir al inicio</Link></section>} />
        </Routes>
      </main>

      <footer className="app-footer">
        <div className="container app-container footer-content">
          <div><strong>Credit Validation</strong><span>Actividad académica de Ingeniería Web · CUN</span></div>
          <p>Recepción y validación de datos. No realiza evaluación ni aprobación crediticia.</p>
        </div>
      </footer>
    </div>
  );
}

export default AppLayout;
