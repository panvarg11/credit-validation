import { describe, expect, it } from 'vitest';
import { calculateAge, getBogotaToday, normalizeName, toApplicationRequest, toPersonRequest, validateApplication, validatePerson } from './forms';

const validPerson = {
  documentType: 'CC', documentNumber: '0012345678', firstName: '  Ana   María ', lastName: "Pérez O'Neil",
  birthDate: '1990-04-12', maritalStatus: 'SINGLE', departmentCode: '11', municipalityCode: '11001',
  address: 'Calle 10 # 2-30', postalCode: '',
};
const validApplication = { monthlyIncome: '1000000', monthlyExpenses: '1200000', dependents: '0', requestedAmount: '5000000' };

describe('person validation', () => {
  it('normalizes outer and repeated spaces in names', () => {
    expect(normalizeName('  Ana   María  ')).toBe('Ana María');
    expect(validatePerson(validPerson, { today: '2026-12-26', municipalities: [{ code: '11001' }] })).toEqual({});
  });

  it.each([
    ['CC', '1', true], ['CC', '12345678901', false], ['CE', '1234567890', true],
    ['PPT', '0123456', true], ['PPT', '123456', false], ['PAS', 'abcde', true],
    ['PAS', 'AB-123', false], ['TI', '12345', false],
  ])('checks academic document format %s/%s', (documentType, documentNumber, valid) => {
    const errors = validatePerson({ ...validPerson, documentType, documentNumber }, { today: '2026-12-26' });
    expect(Boolean(errors.documentNumber)).toBe(!valid);
  });

  it('checks completed ages and future dates against the supplied Bogotá date', () => {
    expect(calculateAge('2008-12-26', '2026-12-26')).toBe(18);
    expect(calculateAge('1906-12-27', '2026-12-26')).toBe(119);
    expect(validatePerson({ ...validPerson, birthDate: '2008-12-27' }, { today: '2026-12-26' }).birthDate).toMatch(/18 y 120/);
    expect(validatePerson({ ...validPerson, birthDate: '1906-12-26' }, { today: '2026-12-26' })).not.toHaveProperty('birthDate');
    expect(validatePerson({ ...validPerson, birthDate: '2027-01-01' }, { today: '2026-12-26' }).birthDate).toMatch(/futura/);
    expect(validatePerson({ ...validPerson, birthDate: '1990-02-31' }, { today: '2026-12-26' }).birthDate).toMatch(/válida/);
    expect(getBogotaToday(new Date('2026-12-27T04:30:00Z'))).toBe('2026-12-26');
  });

  it('rejects invalid name, address, postal code and municipality selection', () => {
    const errors = validatePerson({ ...validPerson, firstName: 'Ana 2', address: 'Calle <x>', postalCode: '12345', municipalityCode: '05001' }, {
      today: '2026-12-26', municipalities: [{ code: '11001' }],
    });
    expect(errors).toMatchObject({
      firstName: expect.any(String), address: expect.any(String), postalCode: expect.any(String), municipalityCode: expect.any(String),
    });
  });

  it('allows only the postal code to be empty', () => {
    const errors = validatePerson({ ...validPerson, postalCode: '' }, { today: '2026-12-26' });
    expect(errors).toEqual({});
    expect(validatePerson({ ...validPerson, firstName: '' }, { today: '2026-12-26' })).toHaveProperty('firstName');
  });
});

describe('application validation', () => {
  it('accepts boundaries and does not compare expenses to income', () => {
    expect(validateApplication({ monthlyIncome: '0', monthlyExpenses: '1000000000', dependents: '50', requestedAmount: '10000000000' })).toEqual({});
  });

  it('rejects negative, excessive, over-precision money and invalid dependents', () => {
    expect(validateApplication({ ...validApplication, monthlyIncome: '-1', monthlyExpenses: '1000000000.01', dependents: '2.5', requestedAmount: '0' }))
      .toMatchObject({ monthlyIncome: expect.any(String), monthlyExpenses: expect.any(String), dependents: expect.any(String), requestedAmount: expect.any(String) });
    expect(validateApplication({ ...validApplication, monthlyIncome: '1.001' })).toHaveProperty('monthlyIncome');
  });

  it('builds only the approved request properties and normalizes a passport', () => {
    const person = toPersonRequest({ ...validPerson, documentType: 'PAS', documentNumber: 'abcde' });
    expect(person.documentNumber).toBe('ABCDE');
    expect(Object.keys(toApplicationRequest(24, validApplication))).toEqual(['personId', 'monthlyIncome', 'monthlyExpenses', 'dependents', 'requestedAmount']);
  });
});
