import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '../..');
const baseUrl = process.env.DEPLOYMENT_BASE_URL || 'http://127.0.0.1:18080';
const evidenceDir = process.env.DEPLOYMENT_EVIDENCE_DIR || resolve(repoRoot, 'docs/evidence/task005');
const routes = [
  { path: '/', heading: 'Información clara.' },
  { path: '/register', heading: 'Crear un registro' },
  { path: '/records', heading: 'Registros' },
];

await mkdir(evidenceDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
const pageErrors = [];
let page;
let personId;
let applicationId;
const report = {
  baseUrl,
  checkedAt: new Date().toISOString(),
  result: 'failed',
  routes: results,
  pageErrors,
  screenshots: [
    'home-1440px.png',
    'register-1440px.png',
    'register-360px.png',
    'person-detail-1440px.png',
    'application-detail-1440px.png',
  ],
};

try {
  page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  for (const route of routes) {
    const response = await page.goto(new URL(route.path, baseUrl).toString(), { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) {
      throw new Error(`${route.path} devolvió HTTP ${response?.status() ?? 'sin respuesta'}`);
    }
    const heading = (await page.locator('main h1').first().innerText()).replaceAll('\n', ' ');
    if (!heading.includes(route.heading)) {
      throw new Error(`${route.path} mostró un encabezado inesperado: ${heading}`);
    }
    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
    }));
    if (layout.documentWidth > layout.viewportWidth) {
      throw new Error(`${route.path} desbordó horizontalmente: ${JSON.stringify(layout)}`);
    }
    results.push({ path: route.path, status: response.status(), heading, ...layout });
    if (route.path === '/') {
      await page.screenshot({ path: resolve(evidenceDir, 'home-1440px.png'), fullPage: true });
    }
    if (route.path === '/register') {
      await page.screenshot({ path: resolve(evidenceDir, 'register-1440px.png'), fullPage: true });
    }
  }

  const personResponse = await page.request.post(new URL('/api/people', baseUrl).toString(), {
    data: {
      documentType: 'PAS',
      documentNumber: `AWS${Date.now()}`,
      firstName: 'Prueba AWS',
      lastName: 'Ficticia',
      birthDate: '1990-04-12',
      address: 'Calle 10 # 2-30',
      departmentCode: '11',
      municipalityCode: '11001',
      maritalStatus: 'SINGLE',
      postalCode: '110111',
    },
  });
  if (personResponse.status() !== 201) throw new Error(`No se pudo crear persona sintética: HTTP ${personResponse.status()}`);
  personId = (await personResponse.json()).id;

  const applicationResponse = await page.request.post(new URL('/api/applications', baseUrl).toString(), {
    data: {
      personId,
      monthlyIncome: 3000000,
      monthlyExpenses: 1200000,
      dependents: 1,
      requestedAmount: 8000000,
    },
  });
  if (applicationResponse.status() !== 201) throw new Error(`No se pudo crear solicitud sintética: HTTP ${applicationResponse.status()}`);
  applicationId = (await applicationResponse.json()).id;

  for (const recordRoute of [
    { path: `/records/person/${personId}`, heading: 'Prueba AWS Ficticia', screenshot: 'person-detail-1440px.png' },
    { path: `/records/application/${applicationId}`, heading: `Solicitud #${applicationId}`, screenshot: 'application-detail-1440px.png' },
  ]) {
    const response = await page.goto(new URL(recordRoute.path, baseUrl).toString(), { waitUntil: 'networkidle' });
    if (!response || response.status() !== 200) throw new Error(`${recordRoute.path} devolvió HTTP ${response?.status() ?? 'sin respuesta'}`);
    const heading = (await page.locator('main h1').first().innerText()).replaceAll('\n', ' ');
    if (!heading.includes(recordRoute.heading)) throw new Error(`${recordRoute.path} mostró un encabezado inesperado: ${heading}`);
    await page.screenshot({ path: resolve(evidenceDir, recordRoute.screenshot), fullPage: true });
    results.push({ path: recordRoute.path, status: response.status(), heading });
  }

  await page.setViewportSize({ width: 360, height: 800 });
  const mobileResponse = await page.goto(new URL('/register', baseUrl).toString(), { waitUntil: 'networkidle' });
  const mobileLayout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  if (mobileResponse?.status() !== 200 || mobileLayout.documentWidth > mobileLayout.viewportWidth) {
    throw new Error(`La vista móvil no pasó: ${JSON.stringify({ status: mobileResponse?.status(), ...mobileLayout })}`);
  }
  await page.screenshot({ path: resolve(evidenceDir, 'register-360px.png'), fullPage: true });
  results.push({ path: '/register (360px)', status: mobileResponse.status(), ...mobileLayout });

  if (pageErrors.length) throw new Error(`Errores JavaScript: ${pageErrors.join('; ')}`);
  report.result = 'passed';
} finally {
  let cleanup = 'passed';
  try {
    if (applicationId) {
      const response = await page.request.delete(new URL(`/api/applications/${applicationId}`, baseUrl).toString());
      if (response.status() !== 204) cleanup = `La solicitud respondió HTTP ${response.status()}.`;
    }
    if (personId) {
      const response = await page.request.delete(new URL(`/api/people/${personId}`, baseUrl).toString());
      if (response.status() !== 204) cleanup = `La persona respondió HTTP ${response.status()}.`;
    }
  } catch (error) {
    cleanup = error.message;
  }
  report.cleanup = cleanup;
  if (cleanup !== 'passed') report.result = 'failed';
  await writeFile(resolve(evidenceDir, 'browser-smoke.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  await browser.close();
}

if (report.result !== 'passed') process.exitCode = 1;
