import { describe, expect, it } from 'vitest';
import { ApiError, applicationsApi, peopleApi, request } from './api';

function jsonResponse(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, headers: { get: () => 'application/json' }, json: async () => payload };
}

describe('API client', () => {
  it('sends the exact Person contract as JSON', async () => {
    const person = { documentType: 'CC', documentNumber: '12345678', firstName: 'Ana' };
    fetch.mockResolvedValue(jsonResponse({ id: 5, ...person }, 201));
    await peopleApi.create(person);
    expect(fetch).toHaveBeenCalledWith('/api/people', expect.objectContaining({
      method: 'POST', headers: expect.objectContaining({ 'Content-Type': 'application/json' }), body: JSON.stringify(person),
    }));
  });

  it('throws a structured API error with status and field details', async () => {
    fetch.mockResolvedValue(jsonResponse({ message: 'La solicitud contiene datos inválidos', details: { monthlyIncome: 'Inválido' } }, 400));
    await expect(request('/api/applications', { method: 'POST', body: {} })).rejects.toMatchObject({
      name: 'ApiError', status: 400, details: { monthlyIncome: 'Inválido' },
    });
  });

  it('returns null for successful 204 deletes', async () => {
    fetch.mockResolvedValue({ ok: true, status: 204, headers: { get: () => null } });
    await expect(applicationsApi.delete(17)).resolves.toBeNull();
  });

  it('reports network failures in Spanish without disguising them as field validation', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(peopleApi.list()).rejects.toMatchObject({ message: expect.stringMatching(/conectar con el Backend/) });
    expect(ApiError).toBeTypeOf('function');
  });
});
