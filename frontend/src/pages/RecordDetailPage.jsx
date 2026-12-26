import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import ApplicationFields from '../components/ApplicationFields';
import ConfirmDialog from '../components/ConfirmDialog';
import { DetailGrid } from '../components/DetailGrid';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import PersonFields from '../components/PersonFields';
import PersonSummary from '../components/PersonSummary';
import StatusBadge from '../components/StatusBadge';
import { useCatalogs } from '../hooks/useCatalogs';
import { applicationsApi, peopleApi } from '../services/api';
import { formatCurrency, formatDate, formatDateTime, maritalStatusLabel, personName } from '../utils/formatters';
import { getFieldErrors, normalizeName, toPersonRequest, validateApplication, validatePerson } from '../validation/forms';

function initialPersonForm(person) {
  return {
    documentType: person.documentType,
    documentNumber: person.documentNumber,
    firstName: person.firstName,
    lastName: person.lastName,
    birthDate: person.birthDate,
    maritalStatus: person.maritalStatus,
    departmentCode: person.departmentCode,
    municipalityCode: person.municipalityCode,
    address: person.address,
    postalCode: person.postalCode || '',
  };
}

export default function RecordDetailPage() {
  const { entityType, id } = useParams();
  const navigate = useNavigate();
  const catalogs = useCatalogs();
  const [record, setRecord] = useState(null);
  const [personValues, setPersonValues] = useState(null);
  const [applicationValues, setApplicationValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadRecord = useCallback(async (signal) => {
    setLoading(true);
    try {
      const data = entityType === 'person'
        ? await peopleApi.get(id, { signal })
        : await applicationsApi.get(id, { signal });
      setRecord(data);
      setError('');
    } catch (failure) {
      if (failure.name !== 'AbortError') setError(failure.message || 'No fue posible consultar el registro.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [entityType, id]);

  useEffect(() => {
    const controller = new AbortController();
    loadRecord(controller.signal);
    return () => controller.abort();
  }, [loadRecord]);

  useEffect(() => {
    if (!record) return;
    if (entityType === 'person') setPersonValues(initialPersonForm(record));
    else setApplicationValues({
      monthlyIncome: String(record.monthlyIncome),
      monthlyExpenses: String(record.monthlyExpenses),
      dependents: String(record.dependents),
      requestedAmount: String(record.requestedAmount),
    });
  }, [entityType, record]);

  const startEditing = () => {
    setFieldErrors({});
    setError('');
    setEditing(true);
  };
  const cancelEditing = () => {
    if (record && entityType === 'person') setPersonValues(initialPersonForm(record));
    if (record && entityType === 'application') setApplicationValues({
      monthlyIncome: String(record.monthlyIncome), monthlyExpenses: String(record.monthlyExpenses),
      dependents: String(record.dependents), requestedAmount: String(record.requestedAmount),
    });
    setFieldErrors({});
    setError('');
    setEditing(false);
  };

  const saveRecord = async (event) => {
    event.preventDefault();
    const errors = entityType === 'person'
      ? validatePerson(personValues, { requireIdentity: false })
      : validateApplication(applicationValues);
    setFieldErrors(errors);
    setError('');
    if (Object.keys(errors).length) return;
    setSaving(true);
    try {
      let updated;
      if (entityType === 'person') {
        const normalized = toPersonRequest(personValues);
        updated = await peopleApi.update(id, {
          firstName: normalizeName(personValues.firstName),
          lastName: normalizeName(personValues.lastName),
          birthDate: personValues.birthDate,
          address: personValues.address.trim(),
          departmentCode: personValues.departmentCode,
          municipalityCode: personValues.municipalityCode,
          maritalStatus: personValues.maritalStatus,
          postalCode: normalized.postalCode,
        });
      } else {
        updated = await applicationsApi.update(id, {
          monthlyIncome: Number(applicationValues.monthlyIncome),
          monthlyExpenses: Number(applicationValues.monthlyExpenses),
          dependents: Number(applicationValues.dependents),
          requestedAmount: Number(applicationValues.requestedAmount),
        });
      }
      setRecord(updated);
      setEditing(false);
      setFieldErrors({});
    } catch (failure) {
      setFieldErrors(getFieldErrors(failure));
      setError(failure.message || 'No fue posible actualizar el registro.');
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async () => {
    setSaving(true);
    setError('');
    try {
      if (entityType === 'person') await peopleApi.delete(id);
      else await applicationsApi.delete(id);
      navigate('/records', { state: { flash: entityType === 'person' ? 'La persona fue eliminada.' : 'La solicitud fue eliminada.' } });
    } catch (failure) {
      setDialogOpen(false);
      setError(failure.message || 'No fue posible eliminar el registro.');
    } finally {
      setSaving(false);
    }
  };

  if (entityType !== 'person' && entityType !== 'application') {
    return <section className="empty-page"><p className="eyebrow">Registro</p><h1>Tipo de registro no válido</h1><Link className="btn btn-primary" to="/records">Volver al listado</Link></section>;
  }

  if (loading) return <LoadingState label="Consultando el registro" />;
  if (error && !record) return <><PageHeader eyebrow="Detalle" title="No se pudo cargar el registro" /><AlertBanner variant="danger">{error}</AlertBanner><Link className="btn btn-outline-secondary" to="/records">Volver al listado</Link></>;
  if (!record) return null;

  const isPerson = entityType === 'person';
  const person = isPerson ? record : record.person;
  const pageTitle = isPerson ? personName(record) : `Solicitud #${record.id}`;

  return <>
    <PageHeader eyebrow={isPerson ? 'Detalle de persona' : 'Detalle de solicitud'} title={pageTitle} description={isPerson ? 'Consulta y actualiza la información personal y residencial.' : 'Consulta y actualiza la información de la solicitud.'}>
      <Link className="btn btn-outline-secondary" to={`/records?tab=${isPerson ? 'people' : 'applications'}`}>Volver al listado</Link>
      {!editing && <button className="btn btn-primary" type="button" onClick={startEditing}>Editar</button>}
      {!editing && <button className="btn btn-outline-danger" type="button" onClick={() => setDialogOpen(true)}>Eliminar</button>}
    </PageHeader>
    {error && <AlertBanner variant="danger" onClose={() => setError('')}>{error}</AlertBanner>}

    {isPerson ? <>
      <section className="detail-card">
        <div className="detail-card-heading"><div><p className="eyebrow">Información personal y residencial</p><h2>Datos de la persona</h2></div><span className="record-id">ID #{record.id}</span></div>
        {editing ? <form onSubmit={saveRecord} noValidate>
          <div className="immutable-record"><span className="immutable-lock" aria-hidden="true">✓</span><div><strong>Identificación inmutable</strong><span>{record.documentType} · {record.documentNumber}</span></div></div>
          {catalogs.loading ? <LoadingState label="Cargando catálogos para edición" /> : catalogs.error ? <AlertBanner variant="danger"><div>{catalogs.error}<button type="button" className="btn btn-link alert-action" onClick={catalogs.retry}>Intentar de nuevo</button></div></AlertBanner> : <PersonFields values={personValues} errors={fieldErrors} onChange={(field, value) => { setPersonValues((current) => ({ ...current, [field]: value })); setFieldErrors((current) => ({ ...current, [field]: undefined })); setError(''); }} documentTypes={catalogs.documentTypes} maritalStatuses={catalogs.maritalStatuses} departments={catalogs.departments} showIdentity={false} />}
          <div className="form-actions"><button className="btn btn-outline-secondary" type="button" onClick={cancelEditing} disabled={saving}>Cancelar</button><button className="btn btn-primary" type="submit" disabled={saving || catalogs.loading || Boolean(catalogs.error)}>{saving ? 'Guardando…' : 'Guardar cambios'}</button></div>
        </form> : <DetailGrid items={[
          { label: 'Identificación', value: `${record.documentType} · ${record.documentNumber}` },
          { label: 'Fecha de nacimiento', value: formatDate(record.birthDate) },
          { label: 'Estado civil', value: maritalStatusLabel(record.maritalStatus) },
          { label: 'Dirección', value: record.address },
          { label: 'Departamento', value: record.departmentName },
          { label: 'Municipio', value: record.municipalityName },
          { label: 'Código postal', value: record.postalCode || 'No registrado' },
        ]} />}
      </section>
    </> : <>
      <section className="detail-card">
        <div className="detail-card-heading"><div><p className="eyebrow">Persona asociada</p><h2>{personName(person)}</h2></div><span className="record-id">Solicitud #{record.id}</span></div>
        <PersonSummary person={person} />
      </section>
      <section className="detail-card">
        <div className="detail-card-heading"><div><p className="eyebrow">Solicitud de crédito</p><h2>Información financiera</h2></div><StatusBadge status={record.status} /></div>
        {editing ? <form onSubmit={saveRecord} noValidate>
          <AlertBanner variant="info">La persona asociada y el estado de la solicitud son inmutables.</AlertBanner>
          <ApplicationFields values={applicationValues} errors={fieldErrors} onChange={(field, value) => { setApplicationValues((current) => ({ ...current, [field]: value })); setFieldErrors((current) => ({ ...current, [field]: undefined })); setError(''); }} />
          <div className="form-actions"><button className="btn btn-outline-secondary" type="button" onClick={cancelEditing} disabled={saving}>Cancelar</button><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button></div>
        </form> : <DetailGrid items={[
          { label: 'Ingresos mensuales', value: formatCurrency(record.monthlyIncome) },
          { label: 'Egresos mensuales', value: formatCurrency(record.monthlyExpenses) },
          { label: 'Personas a cargo', value: record.dependents },
          { label: 'Monto solicitado', value: formatCurrency(record.requestedAmount) },
          { label: 'Estado', value: <StatusBadge status={record.status} /> },
          { label: 'Fecha de registro', value: formatDateTime(record.createdAt) },
        ]} />}
      </section>
    </>}

    {dialogOpen && <ConfirmDialog title={isPerson ? '¿Eliminar esta persona?' : '¿Eliminar esta solicitud?'} busy={saving} onCancel={() => setDialogOpen(false)} onConfirm={deleteRecord}>
      {isPerson ? <p>Se eliminará <strong>{personName(record)}</strong>. Si tiene solicitudes asociadas, el Backend rechazará la operación para conservar la integridad de los datos.</p> : <p>Se eliminará la solicitud <strong>#{record.id}</strong>. La persona asociada permanecerá registrada.</p>}
    </ConfirmDialog>}
  </>;
}
