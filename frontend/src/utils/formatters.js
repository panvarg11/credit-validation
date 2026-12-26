const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '—';
  return copFormatter.format(Number(value));
}

export function formatDate(value) {
  if (!value) return '—';
  const [year, month, day] = String(value).slice(0, 10).split('-');
  if (!year || !month || !day) return '—';
  return `${day}/${month}/${year}`;
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Bogota',
  }).format(date);
}

export function personName(person) {
  return [person?.firstName, person?.lastName].filter(Boolean).join(' ') || 'Persona';
}

export function documentLabel(person) {
  if (!person) return '—';
  return `${person.documentType || ''} ${person.documentNumber || ''}`.trim();
}

const maritalStatusLabels = {
  SINGLE: 'Soltero/a',
  MARRIED: 'Casado/a',
  COMMON_LAW: 'Unión libre',
  DIVORCED: 'Divorciado/a',
  WIDOWED: 'Viudo/a',
  SEPARATED: 'Separado/a',
};

export function maritalStatusLabel(status) {
  return maritalStatusLabels[status] || status || '—';
}
