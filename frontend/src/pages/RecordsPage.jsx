import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { applicationsApi, peopleApi } from '../services/api';
import { documentLabel, formatCurrency, formatDateTime, maritalStatusLabel, personName } from '../utils/formatters';

export default function RecordsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const activeTab = searchParams.get('tab') === 'applications' ? 'applications' : 'people';
  const [people, setPeople] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.flash || '');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadRecords = useCallback(async (signal) => {
    setLoading(true);
    try {
      const [peopleResult, applicationsResult] = await Promise.all([
        peopleApi.list({ signal }),
        applicationsApi.list({ signal }),
      ]);
      setPeople(peopleResult);
      setApplications(applicationsResult);
      setError('');
    } catch (failure) {
      if (failure.name !== 'AbortError') setError(failure.message || 'No fue posible consultar los registros.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRecords(controller.signal);
    return () => controller.abort();
  }, [loadRecords]);

  const changeTab = (tab) => setSearchParams(tab === 'people' ? {} : { tab });

  const confirmDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      if (deleteTarget.type === 'person') await peopleApi.delete(deleteTarget.record.id);
      else if (deleteTarget.type === 'application') await applicationsApi.delete(deleteTarget.record.id);
      else await applicationsApi.deleteAll();
      setDeleteTarget(null);
      setNotice(deleteTarget.type === 'all' ? 'Se eliminaron todas las solicitudes. Las personas permanecen registradas.' : 'El registro fue eliminado.');
      await loadRecords();
    } catch (failure) {
      setDeleteTarget(null);
      setError(failure.message || 'No fue posible eliminar el registro.');
    } finally {
      setDeleting(false);
    }
  };

  return <>
    <PageHeader eyebrow="Consulta y gestión" title="Registros" description="Consulta, edita o elimina personas y solicitudes almacenadas.">
      {activeTab === 'people' ? <Link className="btn btn-primary" to="/register?mode=person">Nueva persona</Link> : <Link className="btn btn-primary" to="/register?mode=application">Nueva solicitud</Link>}
      {activeTab === 'applications' && <button className="btn btn-outline-danger" type="button" disabled={loading || applications.length === 0} onClick={() => setDeleteTarget({ type: 'all' })}>Eliminar todas</button>}
    </PageHeader>
    {notice && <AlertBanner variant="success" onClose={() => setNotice('')}>{notice}</AlertBanner>}
    {error && <AlertBanner variant="danger" onClose={() => setError('')}>
      <div><strong>No se pudo completar la operación.</strong><div>{error}</div><button className="btn btn-link alert-action" type="button" onClick={() => loadRecords()}>Actualizar listado</button></div>
    </AlertBanner>}

    <div className="records-toolbar">
      <div className="records-tabs" role="tablist" aria-label="Tipo de registro">
        <button className={`records-tab${activeTab === 'people' ? ' active' : ''}`} type="button" role="tab" aria-selected={activeTab === 'people'} onClick={() => changeTab('people')}>
          Personas <span className="tab-count">{loading ? '…' : people.length}</span>
        </button>
        <button className={`records-tab${activeTab === 'applications' ? ' active' : ''}`} type="button" role="tab" aria-selected={activeTab === 'applications'} onClick={() => changeTab('applications')}>
          Solicitudes <span className="tab-count">{loading ? '…' : applications.length}</span>
        </button>
      </div>
      <span className="records-note">Información consultada en tiempo real</span>
    </div>

    {loading ? <div className="table-card"><LoadingState label="Consultando registros" /></div> : activeTab === 'people' ? <PeopleTable people={people} onDelete={(person) => setDeleteTarget({ type: 'person', record: person })} /> : <ApplicationsTable applications={applications} onDelete={(application) => setDeleteTarget({ type: 'application', record: application })} />}

    {deleteTarget && <ConfirmDialog
      title={deleteTarget.type === 'all' ? '¿Eliminar todas las solicitudes?' : deleteTarget.type === 'person' ? '¿Eliminar esta persona?' : '¿Eliminar esta solicitud?'}
      confirmLabel={deleteTarget.type === 'all' ? 'Eliminar todas' : 'Eliminar registro'}
      busy={deleting}
      onCancel={() => setDeleteTarget(null)}
      onConfirm={confirmDelete}
    >
      {deleteTarget.type === 'all' ? <p>Se eliminarán <strong>{applications.length} solicitudes</strong>. Las personas asociadas permanecerán registradas.</p> : deleteTarget.type === 'person' ? <p>Se eliminará <strong>{personName(deleteTarget.record)}</strong>. Si tiene solicitudes asociadas, el Backend rechazará la operación.</p> : <p>Se eliminará la solicitud <strong>#{deleteTarget.record.id}</strong>. La persona asociada permanecerá registrada.</p>}
    </ConfirmDialog>}
  </>;
}

function EmptyState({ type }) {
  const isPeople = type === 'people';
  return <div className="empty-state">
    <span className="empty-state-symbol" aria-hidden="true">{isPeople ? 'P' : 'S'}</span>
    <h2>{isPeople ? 'Aún no hay personas registradas' : 'Aún no hay solicitudes registradas'}</h2>
    <p>{isPeople ? 'Registra una persona para comenzar.' : 'Crea una solicitud asociada a una persona.'}</p>
    <Link className="btn btn-primary" to={isPeople ? '/register?mode=person' : '/register?mode=application'}>{isPeople ? 'Registrar persona' : 'Registrar solicitud'}</Link>
  </div>;
}

function PeopleTable({ people, onDelete }) {
  if (!people.length) return <EmptyState type="people" />;
  return <div className="table-card"><div className="table-responsive">
    <table className="table align-middle records-table">
      <caption className="visually-hidden">Personas registradas</caption>
      <thead><tr><th scope="col">Persona</th><th scope="col">Identificación</th><th scope="col">Ubicación</th><th scope="col">Estado civil</th><th scope="col" className="text-end">Acciones</th></tr></thead>
      <tbody>{people.map((person) => <tr key={person.id}>
        <td data-label="Persona"><strong>{personName(person)}</strong><small className="table-subtext">Registro #{person.id}</small></td>
        <td data-label="Identificación">{documentLabel(person)}</td>
        <td data-label="Ubicación"><span>{person.municipalityName}</span><small className="table-subtext">{person.departmentName}</small></td>
        <td data-label="Estado civil">{maritalStatusLabel(person.maritalStatus)}</td>
        <td data-label="Acciones" className="text-end"><div className="table-actions"><Link className="btn btn-sm btn-outline-primary" to={`/records/person/${person.id}`}>Ver / editar</Link><button className="btn btn-sm btn-outline-danger" type="button" aria-label={`Eliminar persona ${personName(person)}`} onClick={() => onDelete(person)}>Eliminar</button></div></td>
      </tr>)}</tbody>
    </table>
  </div></div>;
}

function ApplicationsTable({ applications, onDelete }) {
  if (!applications.length) return <EmptyState type="applications" />;
  return <div className="table-card"><div className="table-responsive">
    <table className="table align-middle records-table">
      <caption className="visually-hidden">Solicitudes registradas</caption>
      <thead><tr><th scope="col">Solicitud</th><th scope="col">Persona</th><th scope="col">Monto solicitado</th><th scope="col">Fecha</th><th scope="col">Estado</th><th scope="col" className="text-end">Acciones</th></tr></thead>
      <tbody>{applications.map((application) => <tr key={application.id}>
        <td data-label="Solicitud"><strong>#{application.id}</strong></td>
        <td data-label="Persona"><strong>{personName(application.person)}</strong><small className="table-subtext">{documentLabel(application.person)}</small></td>
        <td data-label="Monto solicitado" className="money-cell">{formatCurrency(application.requestedAmount)}</td>
        <td data-label="Fecha">{formatDateTime(application.createdAt)}</td>
        <td data-label="Estado"><StatusBadge status={application.status} /></td>
        <td data-label="Acciones" className="text-end"><div className="table-actions"><Link className="btn btn-sm btn-outline-primary" to={`/records/application/${application.id}`}>Ver / editar</Link><button className="btn btn-sm btn-outline-danger" type="button" aria-label={`Eliminar solicitud ${application.id}`} onClick={() => onDelete(application)}>Eliminar</button></div></td>
      </tr>)}</tbody>
    </table>
  </div></div>;
}
