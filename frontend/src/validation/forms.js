const namePattern = /^[\p{L}]+(?:[ '’-][\p{L}]+)*$/u;
const addressPattern = /^[\p{L}\p{N} #.,;:'’/()°ºª-]+$/u;
const asciiDigits = /^[0-9]+$/;
const passportPattern = /^[A-Za-z0-9]+$/;

export function normalizeName(value = '') {
  return value.trim().replace(/ +/g, ' ');
}

export function getBogotaToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function calculateAge(birthDate, today = getBogotaToday()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate || '')) return null;
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number);
  const [todayYear, todayMonth, todayDay] = today.split('-').map(Number);
  const parsedDate = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
  if (parsedDate.getUTCFullYear() !== birthYear || parsedDate.getUTCMonth() !== birthMonth - 1 || parsedDate.getUTCDate() !== birthDay) return null;
  let age = todayYear - birthYear;
  if (todayMonth < birthMonth || (todayMonth === birthMonth && todayDay < birthDay)) age -= 1;
  return age;
}

export function validatePerson(values, options = {}) {
  const errors = {};
  const { requireIdentity = true, municipalities = [] } = options;
  const firstName = normalizeName(values.firstName);
  const lastName = normalizeName(values.lastName);
  const documentNumber = (values.documentNumber || '').trim();
  const address = (values.address || '').trim();

  if (requireIdentity && !values.documentType) errors.documentType = 'Selecciona el tipo de identificación.';
  if (requireIdentity && !documentNumber) errors.documentNumber = 'Ingresa el número de identificación.';
  if (requireIdentity && documentNumber) {
    const valid = values.documentType === 'CC' || values.documentType === 'CE'
      ? asciiDigits.test(documentNumber) && documentNumber.length <= 10
      : values.documentType === 'PPT'
        ? /^\d{7}$/.test(documentNumber)
        : values.documentType === 'PAS'
          ? passportPattern.test(documentNumber) && documentNumber.length >= 5 && documentNumber.length <= 20
          : false;
    if (!valid) errors.documentNumber = 'El número no cumple el formato académico para este tipo de documento.';
  }

  if (!firstName) errors.firstName = 'Ingresa los nombres.';
  else if (firstName.length > 100 || !namePattern.test(firstName)) {
    errors.firstName = 'Usa de 1 a 100 letras, espacios, guiones o apóstrofes.';
  }
  if (!lastName) errors.lastName = 'Ingresa los apellidos.';
  else if (lastName.length > 100 || !namePattern.test(lastName)) {
    errors.lastName = 'Usa de 1 a 100 letras, espacios, guiones o apóstrofes.';
  }

  if (!values.birthDate) errors.birthDate = 'Selecciona la fecha de nacimiento.';
  else {
    const age = calculateAge(values.birthDate, options.today || getBogotaToday());
    if (age === null) errors.birthDate = 'La fecha de nacimiento no es válida.';
    else if (values.birthDate > (options.today || getBogotaToday())) errors.birthDate = 'La fecha no puede ser futura.';
    else if (age < 18 || age > 120) errors.birthDate = 'La edad debe estar entre 18 y 120 años cumplidos.';
  }

  if (!address) errors.address = 'Ingresa la dirección.';
  else if (address.length < 5 || address.length > 200 || !addressPattern.test(address)) {
    errors.address = 'La dirección debe tener entre 5 y 200 caracteres permitidos.';
  }
  if (!values.departmentCode) errors.departmentCode = 'Selecciona el departamento.';
  if (!values.municipalityCode) errors.municipalityCode = 'Selecciona el municipio.';
  else if (municipalities.length && !municipalities.some((item) => item.code === values.municipalityCode)) {
    errors.municipalityCode = 'Selecciona un municipio disponible para este departamento.';
  }
  if (!values.maritalStatus) errors.maritalStatus = 'Selecciona el estado civil.';
  const postalCode = (values.postalCode || '').trim();
  if (postalCode && !/^\d{6}$/.test(postalCode)) errors.postalCode = 'El código postal debe tener seis dígitos.';

  return errors;
}

function validateMoney(value, { minimum, maximum, label }) {
  if (value === '' || value === null || value === undefined) return `Ingresa ${label}.`;
  const normalized = String(value).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return 'Usa un número con máximo dos decimales.';
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < minimum) return `El valor mínimo permitido es ${minimum.toLocaleString('es-CO')} COP.`;
  if (amount > maximum) return `El valor máximo permitido es ${maximum.toLocaleString('es-CO')} COP.`;
  return null;
}

export function validateApplication(values) {
  const errors = {};
  const incomeError = validateMoney(values.monthlyIncome, { minimum: 0, maximum: 1_000_000_000, label: 'los ingresos mensuales' });
  const expensesError = validateMoney(values.monthlyExpenses, { minimum: 0, maximum: 1_000_000_000, label: 'los egresos mensuales' });
  const amountError = validateMoney(values.requestedAmount, { minimum: 1, maximum: 10_000_000_000, label: 'el monto solicitado' });
  if (incomeError) errors.monthlyIncome = incomeError;
  if (expensesError) errors.monthlyExpenses = expensesError;
  if (amountError) errors.requestedAmount = amountError;
  if (values.dependents === '' || values.dependents === null || values.dependents === undefined) {
    errors.dependents = 'Ingresa las personas a cargo.';
  } else if (!/^(?:0|[1-9]\d*)$/.test(String(values.dependents)) || Number(values.dependents) > 50) {
    errors.dependents = 'Ingresa un número entero entre 0 y 50.';
  }
  return errors;
}

export function toPersonRequest(values) {
  const documentNumber = values.documentType === 'PAS'
    ? values.documentNumber.trim().toUpperCase()
    : values.documentNumber.trim();
  return {
    documentType: values.documentType,
    documentNumber,
    firstName: normalizeName(values.firstName),
    lastName: normalizeName(values.lastName),
    birthDate: values.birthDate,
    address: values.address.trim(),
    departmentCode: values.departmentCode,
    municipalityCode: values.municipalityCode,
    maritalStatus: values.maritalStatus,
    postalCode: values.postalCode.trim(),
  };
}

export function toApplicationRequest(personId, values) {
  return {
    personId: Number(personId),
    monthlyIncome: Number(values.monthlyIncome),
    monthlyExpenses: Number(values.monthlyExpenses),
    dependents: Number(values.dependents),
    requestedAmount: Number(values.requestedAmount),
  };
}

export function getFieldErrors(error) {
  return error?.details && typeof error.details === 'object' ? error.details : {};
}
