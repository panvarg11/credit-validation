import { useMunicipalities } from '../hooks/useCatalogs';
import AlertBanner from './AlertBanner';
import FormField from './FormField';
import LoadingState from './LoadingState';

export default function PersonFields({ values, errors = {}, onChange, documentTypes, maritalStatuses, departments, showIdentity = true }) {
  const { municipalities, loading, error, retry } = useMunicipalities(values.departmentCode);
  const inputClass = (field) => `form-control${errors[field] ? ' is-invalid' : ''}`;
  const selectClass = (field) => `form-select${errors[field] ? ' is-invalid' : ''}`;
  const handleDepartmentChange = (event) => {
    onChange('departmentCode', event.target.value);
    onChange('municipalityCode', '');
  };

  return (
    <div className="row g-3">
      {showIdentity && <>
        <div className="col-12 col-md-5">
          <FormField id="documentType" label="Tipo de identificación" error={errors.documentType} required>
            {({ errorId }) => <select id="documentType" className={selectClass('documentType')} value={values.documentType} onChange={(event) => onChange('documentType', event.target.value)} aria-invalid={Boolean(errors.documentType)} aria-describedby={errorId} required>
              <option value="">Selecciona una opción</option>
              {documentTypes.map((item) => <option key={item.code} value={item.code}>{item.label} ({item.code})</option>)}
            </select>}
          </FormField>
        </div>
        <div className="col-12 col-md-7">
          <FormField id="documentNumber" label="Número de identificación" error={errors.documentNumber} required hint="Los formatos son convenciones académicas del proyecto.">
            {({ errorId }) => <input id="documentNumber" className={inputClass('documentNumber')} value={values.documentNumber} onChange={(event) => onChange('documentNumber', event.target.value)} maxLength={20} autoComplete="off" aria-invalid={Boolean(errors.documentNumber)} aria-describedby={errorId} required />}
          </FormField>
        </div>
      </>}
      <div className="col-12 col-md-6">
        <FormField id="firstName" label="Nombres" error={errors.firstName} required>
          {({ errorId }) => <input id="firstName" className={inputClass('firstName')} value={values.firstName} onChange={(event) => onChange('firstName', event.target.value)} maxLength={100} autoComplete="given-name" aria-invalid={Boolean(errors.firstName)} aria-describedby={errorId} required />}
        </FormField>
      </div>
      <div className="col-12 col-md-6">
        <FormField id="lastName" label="Apellidos" error={errors.lastName} required>
          {({ errorId }) => <input id="lastName" className={inputClass('lastName')} value={values.lastName} onChange={(event) => onChange('lastName', event.target.value)} maxLength={100} autoComplete="family-name" aria-invalid={Boolean(errors.lastName)} aria-describedby={errorId} required />}
        </FormField>
      </div>
      <div className="col-12 col-md-6">
        <FormField id="birthDate" label="Fecha de nacimiento" error={errors.birthDate} required>
          {({ errorId }) => <input id="birthDate" type="date" className={inputClass('birthDate')} value={values.birthDate} onChange={(event) => onChange('birthDate', event.target.value)} aria-invalid={Boolean(errors.birthDate)} aria-describedby={errorId} required />}
        </FormField>
      </div>
      <div className="col-12 col-md-6">
        <FormField id="maritalStatus" label="Estado civil" error={errors.maritalStatus} required>
          {({ errorId }) => <select id="maritalStatus" className={selectClass('maritalStatus')} value={values.maritalStatus} onChange={(event) => onChange('maritalStatus', event.target.value)} aria-invalid={Boolean(errors.maritalStatus)} aria-describedby={errorId} required>
            <option value="">Selecciona una opción</option>
            {maritalStatuses.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
          </select>}
        </FormField>
      </div>
      <div className="col-12 col-md-6">
        <FormField id="departmentCode" label="Departamento" error={errors.departmentCode} required>
          {({ errorId }) => <select id="departmentCode" className={selectClass('departmentCode')} value={values.departmentCode} onChange={handleDepartmentChange} aria-invalid={Boolean(errors.departmentCode)} aria-describedby={errorId} required>
            <option value="">Selecciona un departamento</option>
            {departments.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select>}
        </FormField>
      </div>
      <div className="col-12 col-md-6">
        <FormField id="municipalityCode" label="Municipio" error={errors.municipalityCode} required>
          {({ errorId }) => <>
            <select id="municipalityCode" className={selectClass('municipalityCode')} value={values.municipalityCode} onChange={(event) => onChange('municipalityCode', event.target.value)} disabled={!values.departmentCode || loading || Boolean(error)} aria-invalid={Boolean(errors.municipalityCode)} aria-describedby={errorId} required>
              <option value="">{loading ? 'Cargando municipios…' : values.departmentCode ? 'Selecciona un municipio' : 'Selecciona primero un departamento'}</option>
              {municipalities.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
            </select>
            {loading && <LoadingState label="Consultando municipios" compact />}
            {error && <div className="catalog-field-error"><span>{error}</span><button className="btn btn-link btn-sm p-0" type="button" onClick={retry}>Reintentar</button></div>}
          </>}
        </FormField>
      </div>
      <div className="col-12 col-md-8">
        <FormField id="address" label="Dirección de residencia" error={errors.address} required>
          {({ errorId }) => <input id="address" className={inputClass('address')} value={values.address} onChange={(event) => onChange('address', event.target.value)} maxLength={200} autoComplete="street-address" aria-invalid={Boolean(errors.address)} aria-describedby={errorId} required />}
        </FormField>
      </div>
      <div className="col-12 col-md-4">
        <FormField id="postalCode" label="Código postal" error={errors.postalCode} hint="Opcional · seis dígitos">
          {({ errorId }) => <input id="postalCode" inputMode="numeric" className={inputClass('postalCode')} value={values.postalCode} onChange={(event) => onChange('postalCode', event.target.value)} maxLength={6} autoComplete="postal-code" aria-invalid={Boolean(errors.postalCode)} aria-describedby={errorId} />}
        </FormField>
      </div>
      {error && <div className="col-12"><AlertBanner variant="danger">No se pudo cargar el catálogo de municipios. Revisa la conexión con el Backend.</AlertBanner></div>}
    </div>
  );
}
