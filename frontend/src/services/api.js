const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function request(path, options = {}) {
  const { body, headers, ...requestOptions } = options;
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (failure) {
    if (failure.name === 'AbortError') throw failure;
    throw new Error('No fue posible conectar con el Backend. Verifica que esté disponible e inténtalo otra vez.', { cause: failure });
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message || 'No fue posible completar la operación. Intenta nuevamente.',
      payload?.details || {},
    );
  }
  return payload;
}

export const peopleApi = {
  list: (options) => request('/api/people', options),
  get: (id, options) => request(`/api/people/${id}`, options),
  create: (person, options) => request('/api/people', { ...options, method: 'POST', body: person }),
  update: (id, person, options) => request(`/api/people/${id}`, { ...options, method: 'PUT', body: person }),
  delete: (id, options) => request(`/api/people/${id}`, { ...options, method: 'DELETE' }),
};

export const applicationsApi = {
  list: (options) => request('/api/applications', options),
  get: (id, options) => request(`/api/applications/${id}`, options),
  create: (application, options) => request('/api/applications', { ...options, method: 'POST', body: application }),
  update: (id, application, options) => request(`/api/applications/${id}`, { ...options, method: 'PUT', body: application }),
  delete: (id, options) => request(`/api/applications/${id}`, { ...options, method: 'DELETE' }),
  deleteAll: (options) => request('/api/applications', { ...options, method: 'DELETE' }),
};

export const catalogsApi = {
  documentTypes: (options) => request('/api/catalogs/document-types', options),
  maritalStatuses: (options) => request('/api/catalogs/marital-statuses', options),
  departments: (options) => request('/api/catalogs/departments', options),
  municipalities: (departmentCode, options) =>
    request(`/api/catalogs/departments/${encodeURIComponent(departmentCode)}/municipalities`, options),
};
