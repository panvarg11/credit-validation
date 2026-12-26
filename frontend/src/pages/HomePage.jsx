import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import { applicationsApi, peopleApi } from '../services/api';

export default function HomePage() {
  const [counts, setCounts] = useState({ people: 0, applications: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCounts = useCallback(async (signal) => {
    setLoading(true);
    try {
      const [people, applications] = await Promise.all([
        peopleApi.list({ signal }),
        applicationsApi.list({ signal }),
      ]);
      setCounts({ people: people.length, applications: applications.length });
      setError('');
    } catch (failure) {
      if (failure.name !== 'AbortError') setError(failure.message || 'No se pudo consultar el Backend.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCounts(controller.signal);
    return () => controller.abort();
  }, [loadCounts]);

  return (
    <>
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light">Recepción y validación de datos</p>
          <h1>Información clara.<br /><span>Registro confiable.</span></h1>
          <p>Un espacio académico para registrar personas y solicitudes de crédito, validar la información y mantenerla organizada.</p>
          <div className="hero-actions">
            <Link className="btn btn-light btn-lg" to="/register?mode=application">Registrar solicitud <span aria-hidden="true">→</span></Link>
            <Link className="btn btn-outline-light btn-lg" to="/records">Consultar registros</Link>
          </div>
          <p className="hero-note">Este módulo no evalúa capacidad de pago ni aprueba créditos.</p>
        </div>
        <div className="hero-side" aria-hidden="true">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-card"><span className="hero-card-icon">CV</span><div className="hero-card-line long" /><div className="hero-card-line" /><div className="hero-card-bottom"><span /><span /><span /></div></div>
          <div className="hero-caption">Datos verificados<br /><strong>con cuidado</strong></div>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="summary-heading">
        <PageHeader eyebrow="Resumen del sistema" title="Registros almacenados" titleLevel={2} titleId="summary-heading" description="Conteos consultados directamente desde el Backend." />
        {error && <AlertBanner variant="danger" onClose={() => setError('')}>
          <div><strong>No se pudo consultar el Backend.</strong><div>{error}</div><button type="button" className="btn btn-link alert-action" onClick={() => loadCounts()}>Intentar de nuevo</button></div>
        </AlertBanner>}
        <div className="row g-3 summary-grid" aria-labelledby="summary-heading">
          <div className="col-12 col-md-6">
            <article className="summary-card">
              <span className="summary-icon icon-blue" aria-hidden="true">P</span>
              <div><p>Personas registradas</p><strong aria-label={`${loading ? 'Cargando' : counts.people} personas registradas`}>{loading ? '—' : counts.people}</strong></div>
              <Link to="/records?tab=people" aria-label="Ver personas registradas">Ver personas <span aria-hidden="true">→</span></Link>
            </article>
          </div>
          <div className="col-12 col-md-6">
            <article className="summary-card">
              <span className="summary-icon icon-teal" aria-hidden="true">S</span>
              <div><p>Solicitudes registradas</p><strong aria-label={`${loading ? 'Cargando' : counts.applications} solicitudes registradas`}>{loading ? '—' : counts.applications}</strong></div>
              <Link to="/records?tab=applications" aria-label="Ver solicitudes registradas">Ver solicitudes <span aria-hidden="true">→</span></Link>
            </article>
          </div>
        </div>
        {loading && <LoadingState label="Actualizando el resumen" compact />}
      </section>

      <section className="home-actions-section">
        <div><p className="eyebrow">Continúa tu trabajo</p><h2>¿Qué deseas hacer?</h2><p>Elige una acción para comenzar o revisar la información registrada.</p></div>
        <div className="action-cards">
          <Link className="action-card" to="/register?mode=application"><span className="action-card-number">01</span><strong>Nueva solicitud</strong><span>Registrar los datos de una persona y su solicitud.</span><span className="action-arrow" aria-hidden="true">↗</span></Link>
          <Link className="action-card" to="/register?mode=person"><span className="action-card-number">02</span><strong>Nueva persona</strong><span>Guardar información personal y residencial.</span><span className="action-arrow" aria-hidden="true">↗</span></Link>
          <Link className="action-card" to="/records"><span className="action-card-number">03</span><strong>Consultar registros</strong><span>Ver, editar o eliminar personas y solicitudes.</span><span className="action-arrow" aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </>
  );
}
