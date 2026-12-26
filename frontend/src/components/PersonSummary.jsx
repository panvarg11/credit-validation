import { formatDate, maritalStatusLabel, personName } from '../utils/formatters';

export default function PersonSummary({ person, compact = false }) {
  if (!person) return null;
  return (
    <dl className={`person-summary ${compact ? 'person-summary-compact' : ''}`}>
      <div><dt>Persona</dt><dd>{personName(person)}</dd></div>
      <div><dt>Identificación</dt><dd>{person.documentType} {person.documentNumber}</dd></div>
      {!compact && <>
        <div><dt>Fecha de nacimiento</dt><dd>{formatDate(person.birthDate)}</dd></div>
        <div><dt>Estado civil</dt><dd>{maritalStatusLabel(person.maritalStatus)}</dd></div>
        <div><dt>Residencia</dt><dd>{person.address}, {person.municipalityName}, {person.departmentName}</dd></div>
        {person.postalCode && <div><dt>Código postal</dt><dd>{person.postalCode}</dd></div>}
      </>}
    </dl>
  );
}
