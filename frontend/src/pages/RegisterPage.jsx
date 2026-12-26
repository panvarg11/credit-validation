import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AlertBanner from '../components/AlertBanner';
import ApplicationFields from '../components/ApplicationFields';
import FormField from '../components/FormField';
import PageHeader from '../components/PageHeader';
import PersonFields from '../components/PersonFields';
import PersonSummary from '../components/PersonSummary';
import LoadingState from '../components/LoadingState';
import { useCatalogs } from '../hooks/useCatalogs';
import { applicationsApi, peopleApi } from '../services/api';
import { getFieldErrors, toApplicationRequest, toPersonRequest, validateApplication, validatePerson } from '../validation/forms';
import { documentLabel, personName } from '../utils/formatters';

const emptyPerson = {
  documentType: '', documentNumber: '', firstName: '', lastName: '', birthDate: '', maritalStatus: '',
  departmentCode: '', municipalityCode: '', address: '', postalCode: '',
};
const emptyApplication = { monthlyIncome: '', monthlyExpenses: '', dependents: '', requestedAmount: '' };

function matchingPerson(people, values) {
  const wantedNumber = values.documentType === 'PAS' ? values.documentNumber.trim().toUpperCase() : values.documentNumber.trim();
  return people.find((person) => person.documentType === values.documentType && person.documentNumber === wantedNumber);
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const catalogs = useCatalogs();
  const initialMode = new URLSearchParams(location.search).get('mode') === 'person' ? 'person' : 'application';
  const [mode, setMode] = useState(initialMode);
  const [personMode, setPersonMode] = useState('new');
  const [personValues, setPersonValues] = useState(emptyPerson);
  const [applicationValues, setApplicationValues] = useState(emptyApplication);
  const [people, setPeople] = useState([]);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleError, setPeopleError] = useState('');
  const [selectedPersonId, setSelectedPersonId] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedPerson = useMemo(() => people.find((person) => String(person.id) === String(selectedPersonId)), [people, selectedPersonId]);

  useEffect(() => {
    if (mode !== 'application' || personMode !== 'existing') return undefined;
    const controller = new AbortController();
    setPeopleLoading(true);
    setPeopleError('');
    peopleApi.list({ signal: controller.signal }).then(setPeople).catch((error) => {
      if (error.name !== 'AbortError') setPeopleError(error.message || 'No fue posible consultar las personas.');
    }).finally(() => {
      if (!controller.signal.aborted) setPeopleLoading(false);
    });
    return () => controller.abort();
  }, [mode, personMode]);

  const changePerson = (field, value) => {
    setPersonValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setServerError('');
  };
  const changeApplication = (field, value) => {
    setApplicationValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setServerError('');
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
    setNotice('');
    navigate(`/register?mode=${nextMode}`, { replace: true });
  };

  const submitPerson = async (event) => {
    event.preventDefault();
    const errors = validatePerson(personValues, { municipalities: [] });
    setFieldErrors(errors);
    setServerError('');
    if (Object.keys(errors).length) return;
    setSubmitting(true);
    try {
      const created = await peopleApi.create(toPersonRequest(personValues));
      navigate('/records?tab=people', { state: { flash: `La persona ${personName(created)} fue registrada correctamente.` } });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    const nextErrors = validateApplication(applicationValues);
    if (personMode === 'new') Object.assign(nextErrors, validatePerson(personValues, { municipalities: [] }));
    else if (!selectedPersonId || !selectedPerson) nextErrors.personId = 'Selecciona una persona registrada.';
    setFieldErrors(nextErrors);
    setServerError('');
    setNotice('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    let person = selectedPerson;
    try {
      if (personMode === 'new') {
        try {
          person = await peopleApi.create(toPersonRequest(personValues));
          setPeople((current) => [...current, person]);
        } catch (error) {
          if (error.status === 409) {
            const currentPeople = await peopleApi.list();
            setPeople(currentPeople);
            const duplicate = matchingPerson(currentPeople, personValues);
            if (duplicate) {
              setSelectedPersonId(String(duplicate.id));
              setPersonMode('existing');
              setNotice('Ya existe una persona con esa identificación. Selecciónala para continuar; sus datos no se modificarán.');
              return;
            }
          }
          setFieldErrors(getFieldErrors(error));
          setServerError(error.message);
          return;
        }
      }

      const createdApplication = await applicationsApi.create(toApplicationRequest(person.id, applicationValues));
      navigate('/records?tab=applications', {
        state: { flash: `La solicitud #${createdApplication.id} quedó registrada con estado activa.` },
      });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      const createdPersonNotice = personMode === 'new' && person?.id
        ? ` La persona quedó registrada con el identificador ${person.id}; no se eliminará automáticamente.`
        : '';
      setServerError(`${error.message}${createdPersonNotice}`);
    } finally {
      setSubmitting(false);
    }
  };

  const catalogBlocked = (mode === 'person' || personMode === 'new') && (catalogs.loading || Boolean(catalogs.error));

  return (
    <>
      <PageHeader eyebrow="Registro" title="Crear un registro" description="Completa la información. Los datos se validan nuevamente en el Backend antes de guardarse." />
      <div className="register-tabs" role="tablist" aria-label="Tipo de registro">
        <button type="button" role="tab" aria-selected={mode === 'application'} className={`register-tab${mode === 'application' ? ' active' : ''}`} onClick={() => changeMode('application')}>
          <span className="register-tab-icon" aria-hidden="true">01</span><span><strong>Nueva solicitud</strong><small>Datos personales y financieros</small></span>
        </button>
        <button type="button" role="tab" aria-selected={mode === 'person'} className={`register-tab${mode === 'person' ? ' active' : ''}`} onClick={() => changeMode('person')}>
          <span className="register-tab-icon" aria-hidden="true">02</span><span><strong>Nueva persona</strong><small>Datos personales y residenciales</small></span>
        </button>
      </div>

      {catalogs.error && <AlertBanner variant="danger">
        <div><strong>No se pudieron cargar los catálogos.</strong><div>{catalogs.error}</div><button type="button" className="btn btn-link alert-action" onClick={catalogs.retry}>Volver a intentar</button></div>
      </AlertBanner>}
      {notice && <AlertBanner variant="warning" onClose={() => setNotice('')}>{notice}</AlertBanner>}
      {serverError && <AlertBanner variant="danger" onClose={() => setServerError('')}>
        <strong>No se pudo guardar el registro.</strong><div>{serverError}</div>
      </AlertBanner>}

      {mode === 'person' ? <form className="form-card" onSubmit={submitPerson} noValidate>
        <div className="form-card-heading"><span className="section-number">A</span><div><h2>Información de la persona</h2><p>Todos los campos son obligatorios, excepto el código postal.</p></div></div>
        {catalogs.loading ? <LoadingState label="Cargando catálogos del formulario" /> : <PersonFields values={personValues} errors={fieldErrors} onChange={changePerson} documentTypes={catalogs.documentTypes} maritalStatuses={catalogs.maritalStatuses} departments={catalogs.departments} />}
        <div className="form-actions"><Link className="btn btn-outline-secondary" to="/">Cancelar</Link><button className="btn btn-primary btn-lg" type="submit" disabled={submitting || catalogBlocked}>{submitting ? 'Guardando…' : 'Registrar persona'}</button></div>
      </form> : <form className="registration-form" onSubmit={submitApplication} noValidate>
        <section className="form-card">
          <div className="form-card-heading"><span className="section-number">A</span><div><h2>Persona solicitante</h2><p>Elige una persona existente o registra sus datos para asociarlos a esta solicitud.</p></div></div>
          <div className="choice-grid" role="radiogroup" aria-label="Persona solicitante">
            <label className={`choice-card${personMode === 'new' ? ' selected' : ''}`}>
              <input type="radio" name="personMode" value="new" checked={personMode === 'new'} onChange={() => { setPersonMode('new'); setFieldErrors({}); setServerError(''); setNotice(''); }} />
              <span><strong>Registrar persona nueva</strong><small>Completar datos personales y residenciales.</small></span>
            </label>
            <label className={`choice-card${personMode === 'existing' ? ' selected' : ''}`}>
              <input type="radio" name="personMode" value="existing" checked={personMode === 'existing'} onChange={() => { setPersonMode('existing'); setFieldErrors({}); setServerError(''); setNotice(''); }} />
              <span><strong>Usar persona registrada</strong><small>Sus datos se conservan sin cambios.</small></span>
            </label>
          </div>
          {personMode === 'new' && (catalogs.loading ? <LoadingState label="Cargando catálogos del formulario" /> : <PersonFields values={personValues} errors={fieldErrors} onChange={changePerson} documentTypes={catalogs.documentTypes} maritalStatuses={catalogs.maritalStatuses} departments={catalogs.departments} />)}
          {personMode === 'existing' && <div className="existing-person-panel">
            {peopleLoading ? <LoadingState label="Consultando personas registradas" /> : peopleError ? <AlertBanner variant="danger">{peopleError}</AlertBanner> : <>
              <FormField id="personId" label="Persona" error={fieldErrors.personId} required>
                {({ errorId }) => <select id="personId" className={`form-select${fieldErrors.personId ? ' is-invalid' : ''}`} value={selectedPersonId} onChange={(event) => { setSelectedPersonId(event.target.value); setFieldErrors((current) => ({ ...current, personId: undefined })); }} aria-describedby={errorId} required>
                  <option value="">Selecciona una persona</option>
                  {people.map((person) => <option key={person.id} value={person.id}>{personName(person)} · {documentLabel(person)}</option>)}
                </select>}
              </FormField>
              {selectedPerson ? <div className="readonly-person"><div className="readonly-heading"><span className="readonly-lock" aria-hidden="true">✓</span><div><strong>Información asociada</strong><span>Se enviará la solicitud sin modificar estos datos.</span></div></div><PersonSummary person={selectedPerson} /></div> : people.length === 0 && <div className="empty-inline"><strong>Aún no hay personas registradas.</strong><span>Registra una persona nueva para continuar.</span></div>}
            </>}
          </div>}
        </section>

        <section className="form-card">
          <div className="form-card-heading"><span className="section-number">B</span><div><h2>Información financiera</h2><p>Se registra la información reportada; el sistema no evalúa capacidad de pago.</p></div></div>
          <ApplicationFields values={applicationValues} errors={fieldErrors} onChange={changeApplication} />
        </section>

        <div className="form-actions form-actions-sticky">
          <Link className="btn btn-outline-secondary" to="/">Cancelar</Link>
          <button className="btn btn-primary btn-lg" type="submit" disabled={submitting || catalogBlocked || (personMode === 'existing' && (peopleLoading || Boolean(peopleError)))}>
            {submitting ? 'Guardando solicitud…' : 'Registrar solicitud'}
          </button>
        </div>
        <p className="form-disclaimer">Al registrar una solicitud, la persona queda asociada sin cambios. Cada persona puede tener máximo una solicitud activa.</p>
      </form>}
    </>
  );
}
