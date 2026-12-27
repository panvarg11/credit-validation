import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const baseUrl = process.env.DEPLOYMENT_BASE_URL || 'http://127.0.0.1:18080';
const evidenceDir = process.env.DEPLOYMENT_EVIDENCE_DIR || resolve(root, 'docs/evidence/task005-fix001');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
const report = { result: 'failed', origin: baseUrl, views: [], catalogs: {}, crud: {}, cleanup: 'pending' };
let personId;
let applicationId;

async function browserRequest(method, path, payload) {
  return page.evaluate(async ({ method, path, payload }) => {
    const response = await fetch(path, {
      method,
      headers: { Accept: 'application/json', ...(payload ? { 'Content-Type': 'application/json' } : {}) },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null };
  }, { method, path, payload });
}

try {
  for (const [path, expectedHeading] of [
    ['/', 'Información clara.'],
    ['/register', 'Crear un registro'],
    ['/records', 'Registros'],
  ]) {
    const response = await page.goto(new URL(path, baseUrl).toString(), { waitUntil: 'networkidle' });
    if (response?.status() !== 200) throw new Error(`${path}: HTTP ${response?.status()}`);
    const heading = (await page.locator('main h1').first().innerText()).replaceAll('\n', ' ');
    if (!heading.includes(expectedHeading)) throw new Error(`${path}: vista inesperada (${heading})`);
    report.views.push({ path, status: response.status(), heading });
  }

  const [departments, municipalities, maritalStatuses, documentTypes] = await Promise.all([
    browserRequest('GET', '/api/catalogs/departments'),
    browserRequest('GET', '/api/catalogs/departments/11/municipalities'),
    browserRequest('GET', '/api/catalogs/marital-statuses'),
    browserRequest('GET', '/api/catalogs/document-types'),
  ]);
  for (const result of [departments, municipalities, maritalStatuses, documentTypes]) {
    if (result.status !== 200) throw new Error(`Catálogo respondió HTTP ${result.status}`);
  }
  report.catalogs = {
    departments: departments.body.length,
    municipalitiesForBogota: municipalities.body.length,
    maritalStatuses: maritalStatuses.body.length,
    documentTypes: documentTypes.body.length,
  };

  await page.goto(new URL('/register?mode=person', baseUrl).toString(), { waitUntil: 'networkidle' });
  await page.getByLabel('Fecha de nacimiento').fill('2009-12-27');
  await page.getByRole('button', { name: 'Registrar persona' }).click();
  await page.getByText('La edad debe estar entre 18 y 120 años cumplidos.').waitFor();
  report.crud.minimumAgeRejected = true;

  const person = await browserRequest('POST', '/api/people', {
    documentType: 'PAS', documentNumber: `CORS${Date.now()}`, firstName: 'Prueba CORS', lastName: 'Sintética',
    birthDate: '1990-04-12', address: 'Calle 10 # 2-30', departmentCode: '11', municipalityCode: '11001',
    maritalStatus: 'SINGLE', postalCode: '110111',
  });
  if (person.status !== 201) throw new Error(`POST persona: HTTP ${person.status}`);
  personId = person.body.id;

  const application = await browserRequest('POST', '/api/applications', {
    personId, monthlyIncome: 3000000, monthlyExpenses: 1200000, dependents: 1, requestedAmount: 8000000,
  });
  if (application.status !== 201) throw new Error(`POST solicitud: HTTP ${application.status}`);
  applicationId = application.body.id;
  const duplicate = await browserRequest('POST', '/api/applications', {
    personId, monthlyIncome: 3000000, monthlyExpenses: 1200000, dependents: 1, requestedAmount: 8000000,
  });
  if (duplicate.status !== 409) throw new Error(`Solicitud activa duplicada: HTTP ${duplicate.status}`);

  for (const path of [`/records/person/${personId}`, `/records/application/${applicationId}`]) {
    const response = await page.goto(new URL(path, baseUrl).toString(), { waitUntil: 'networkidle' });
    if (response?.status() !== 200) throw new Error(`${path}: HTTP ${response?.status()}`);
    const heading = (await page.locator('main h1').first().innerText()).replaceAll('\n', ' ');
    if (path.includes('/person/') && !heading.includes('Prueba CORS Sintética')) throw new Error('Detalle persona inesperado.');
    if (path.includes('/application/') && !heading.startsWith('Solicitud #')) throw new Error('Detalle solicitud inesperado.');
    report.views.push({
      path: path.replace(/\/\d+$/, '/:id'),
      status: response.status(),
      heading: path.includes('/application/') ? 'Solicitud #<id>' : heading,
    });
  }

  const people = await browserRequest('GET', '/api/people');
  const applicationList = await browserRequest('GET', '/api/applications');
  const personDetail = await browserRequest('GET', `/api/people/${personId}`);
  const applicationDetail = await browserRequest('GET', `/api/applications/${applicationId}`);
  if (![people, applicationList, personDetail, applicationDetail].every((item) => item.status === 200)) {
    throw new Error('La consulta de registros no respondió HTTP 200.');
  }

  const personUpdate = await browserRequest('PUT', `/api/people/${personId}`, {
    firstName: 'Prueba CORS Editada', lastName: 'Sintética', birthDate: '1990-04-12', address: 'Carrera 8 # 12-30',
    departmentCode: '11', municipalityCode: '11001', maritalStatus: 'SINGLE', postalCode: '110111',
  });
  const applicationUpdate = await browserRequest('PUT', `/api/applications/${applicationId}`, {
    monthlyIncome: 9000000, monthlyExpenses: 1200000, dependents: 2, requestedAmount: 8000000,
  });
  if (personUpdate.status !== 200 || applicationUpdate.status !== 200) throw new Error('PUT de persona/solicitud falló.');

  const applicationDelete = await browserRequest('DELETE', `/api/applications/${applicationId}`);
  applicationId = undefined;
  const personDelete = await browserRequest('DELETE', `/api/people/${personId}`);
  personId = undefined;
  if (applicationDelete.status !== 204 || personDelete.status !== 204) throw new Error('DELETE sintético falló.');

  const swagger = await page.goto(new URL('/swagger-ui.html', baseUrl).toString(), { waitUntil: 'networkidle' });
  if (swagger?.status() !== 200) throw new Error(`Swagger: HTTP ${swagger?.status()}`);
  report.views.push({ path: '/swagger-ui.html', status: swagger.status() });
  report.crud = {
    minimumAgeRejected: true, personCreatedAndUpdated: true, applicationCreatedAndUpdated: true,
    activeDuplicateRejected: duplicate.status, reads: 4, deletedSyntheticRecords: true,
  };
  report.result = 'passed';
} finally {
  const cleanupErrors = [];
  if (applicationId) {
    const response = await browserRequest('DELETE', `/api/applications/${applicationId}`);
    if (response.status !== 204) cleanupErrors.push(`application ${response.status}`);
  }
  if (personId) {
    const response = await browserRequest('DELETE', `/api/people/${personId}`);
    if (response.status !== 204) cleanupErrors.push(`person ${response.status}`);
  }
  report.cleanup = cleanupErrors.length ? cleanupErrors.join(', ') : 'passed';
  if (cleanupErrors.length) report.result = 'failed';
  await mkdir(evidenceDir, { recursive: true });
  await writeFile(resolve(evidenceDir, 'browser-cors-smoke.json'), `${JSON.stringify(report, null, 2)}\n`);
  await browser.close();
}

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
if (report.result !== 'passed') process.exitCode = 1;
