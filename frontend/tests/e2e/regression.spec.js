import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const evidenceDirectory = path.resolve('../docs/evidence/task004/responsive');
const personDoc = '9000042001';
const newApplicationPersonDoc = '9000042004';

async function fillPerson(page, documentNumber, firstName = 'Ana QA') {
  await page.getByLabel('Tipo de identificación').selectOption('CC');
  await page.getByLabel('Número de identificación').fill(documentNumber);
  await page.getByLabel('Nombres').fill(firstName);
  await page.getByLabel('Apellidos').fill('Prueba Integral');
  await page.getByLabel('Fecha de nacimiento').fill('1990-04-12');
  await page.getByLabel('Estado civil').selectOption('SINGLE');
  await page.getByLabel('Departamento').selectOption('11');
  await expect(page.getByLabel('Municipio')).toBeEnabled();
  await page.getByLabel('Municipio').selectOption('11001');
  await page.getByLabel('Dirección de residencia').fill('Calle 10 # 2-30');
  await page.getByLabel('Código postal').fill('110111');
}

async function fillFinances(page, income = '5000000') {
  await page.getByLabel('Ingresos mensuales').fill(income);
  await page.getByLabel('Egresos mensuales').fill('1200000');
  await page.getByLabel('Personas a cargo').fill('2');
  await page.getByLabel('Monto solicitado').fill('8000000');
}

async function submitPerson(page, documentNumber, firstName) {
  await page.goto('/register?mode=person');
  await expect(page.getByRole('heading', { name: 'Información de la persona' })).toBeVisible();
  await fillPerson(page, documentNumber, firstName);
  await page.getByRole('button', { name: 'Registrar persona' }).click();
}

async function selectExistingPerson(page, documentNumber) {
  await page.goto('/register?mode=application');
  await page.getByLabel('Usar persona registrada').check();
  const option = page.locator('#personId option').filter({ hasText: documentNumber });
  await expect(option).toHaveCount(1);
  await page.locator('#personId').selectOption({ label: await option.textContent() });
}

async function checkNoHorizontalOverflow(page, width, label) {
  const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content, `${label} overflow at ${width}px: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(width + 1);
}

test('E2E-001..024: end-to-end funcional, errores, borrados y responsividad', async ({ page }) => {
  test.setTimeout(180_000);
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await test.step('E2E-001: inicio muestra contadores consultados dinámicamente', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Registros almacenados' })).toBeVisible();
    await expect(page.locator('.summary-card').nth(0).locator('strong')).toHaveText('0');
    await expect(page.locator('.summary-card').nth(1).locator('strong')).toHaveText('0');
  });

  await test.step('E2E-002: registra persona válida', async () => {
    await submitPerson(page, personDoc);
    await expect(page).toHaveURL(/\/records\?tab=people/);
    await expect(page.getByText('Ana QA Prueba Integral', { exact: true })).toBeVisible();
  });

  await test.step('E2E-003: identificación duplicada se rechaza y conserva entrada', async () => {
    await page.goto('/register?mode=person');
    await fillPerson(page, personDoc, 'Ana Duplicada');
    await page.getByRole('button', { name: 'Registrar persona' }).click();
    await expect(page.getByText('No se pudo guardar el registro.')).toBeVisible();
    await expect(page.locator('#documentNumber')).toHaveValue(personDoc);
  });

  await test.step('E2E-004: registra solicitud creando persona nueva', async () => {
    await page.goto('/register?mode=application');
    await fillPerson(page, newApplicationPersonDoc, 'Lucía Persistencia');
    await fillFinances(page);
    await page.getByRole('button', { name: 'Registrar solicitud' }).click();
    await expect(page).toHaveURL(/\/records\?tab=applications/);
    await expect(page.getByText('Lucía Persistencia Prueba Integral', { exact: true })).toBeVisible();
  });

  await test.step('E2E-005: registra solicitud vinculada a persona existente', async () => {
    await selectExistingPerson(page, personDoc);
    await expect(page.getByText('Se enviará la solicitud sin modificar estos datos.')).toBeVisible();
    await fillFinances(page, '6000000');
    await page.getByRole('button', { name: 'Registrar solicitud' }).click();
    await expect(page).toHaveURL(/\/records\?tab=applications/);
    await expect(page.getByText('Ana QA Prueba Integral', { exact: true })).toBeVisible();
  });

  await test.step('E2E-006: segunda solicitud activa se rechaza por conflicto de negocio', async () => {
    await selectExistingPerson(page, personDoc);
    await fillFinances(page, '7000000');
    await page.getByRole('button', { name: 'Registrar solicitud' }).click();
    await expect(page.getByText('No se pudo guardar el registro.')).toBeVisible();
    await expect(page.locator('#personId')).toHaveValue(/\d+/);
  });

  let appId;
  let personId;
  await test.step('E2E-007/008: listados dinámicos de personas y solicitudes', async () => {
    await page.goto('/records');
    const personRow = page.getByRole('row').filter({ hasText: personDoc });
    await expect(personRow).toBeVisible();
    personId = (await personRow.getByRole('link', { name: 'Ver / editar' }).getAttribute('href')).split('/').at(-1);
    await page.getByRole('tab', { name: /Solicitudes/ }).click();
    const appRow = page.getByRole('row').filter({ hasText: newApplicationPersonDoc });
    await expect(appRow).toBeVisible();
    await appRow.getByRole('link', { name: 'Ver / editar' }).click();
    await expect(page).toHaveURL(/\/records\/application\/\d+$/);
    appId = page.url().split('/').at(-1);
  });

  await test.step('E2E-009/010: detalles de persona y solicitud', async () => {
    await page.goto(`/records/person/${personId}`);
    await expect(page.getByRole('heading', { name: 'Ana QA Prueba Integral' })).toBeVisible();
    await page.goto(`/records/application/${appId}`);
    await expect(page.getByRole('heading', { name: `Solicitud #${appId}` })).toBeVisible();
  });

  await test.step('E2E-011: actualiza únicamente campos permitidos de persona', async () => {
    await page.goto(`/records/person/${personId}`);
    await page.getByRole('button', { name: 'Editar' }).click();
    await expect(page.locator('#documentType')).toHaveCount(0);
    await expect(page.locator('#documentNumber')).toHaveCount(0);
    await page.getByLabel('Dirección de residencia').fill('Carrera 8 # 12-30');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByText('Carrera 8 # 12-30')).toBeVisible();
  });

  await test.step('E2E-012/013: actualiza datos financieros y conserva identidad/estado inmutables', async () => {
    await page.goto(`/records/application/${appId}`);
    await page.getByRole('button', { name: 'Editar' }).click();
    await expect(page.locator('#personId')).toHaveCount(0);
    await expect(page.locator('#status')).toHaveCount(0);
    await page.getByLabel('Ingresos mensuales').fill('9000000');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.getByText(/9\.000\.000/)).toBeVisible();
  });

  await test.step('E2E-014: formulario rechaza datos personales inválidos', async () => {
    await page.goto('/register?mode=person');
    await fillPerson(page, '9000042014', 'Ana 2');
    await page.getByRole('button', { name: 'Registrar persona' }).click();
    await expect(page.getByText('Usa de 1 a 100 letras, espacios, guiones o apóstrofes.')).toBeVisible();
  });

  await test.step('E2E-015: formulario rechaza datos financieros inválidos', async () => {
    await selectExistingPerson(page, newApplicationPersonDoc);
    await fillFinances(page, '-1');
    await page.getByRole('button', { name: 'Registrar solicitud' }).click();
    await expect(page.locator('#monthlyIncome-error')).toHaveText('Usa un número con máximo dos decimales.');
  });

  await test.step('E2E-016: selector municipal depende del departamento y limpia selección previa', async () => {
    await page.goto('/register?mode=person');
    await page.getByLabel('Departamento').selectOption('05');
    await expect(page.locator('#municipalityCode option[value="05001"]')).toHaveCount(1);
    await page.getByLabel('Municipio').selectOption('05001');
    await page.getByLabel('Departamento').selectOption('11');
    await expect(page.getByLabel('Municipio')).toHaveValue('');
    await expect(page.locator('#municipalityCode option[value="11001"]')).toHaveCount(1);
  });

  await test.step('E2E responsive: cuatro vistas a 360, 768 y 1440 px, incluida navegación y diálogos', async () => {
    await mkdir(evidenceDirectory, { recursive: true });
    const viewports = [360, 768, 1440];
    const routes = [
      ['home', '/'],
      ['register', '/register?mode=person'],
      ['records', '/records'],
      ['person-detail', `/records/person/${personId}`],
      ['application-detail', `/records/application/${appId}`],
    ];
    for (const width of viewports) {
      await page.setViewportSize({ width, height: 900 });
      for (const [name, route] of routes) {
        await page.goto(route);
        await page.locator('#main-content').waitFor();
        await checkNoHorizontalOverflow(page, width, name);
        if (width < 1440) await page.screenshot({ path: path.join(evidenceDirectory, `${name}-${width}px.png`), fullPage: true });
      }
      await page.goto('/register?mode=person');
      await page.getByRole('button', { name: 'Registrar persona' }).click();
      await expect(page.getByText('Ingresa los nombres.')).toBeVisible();
      await checkNoHorizontalOverflow(page, width, 'personal-validation-message');
      if (width < 1440) await page.screenshot({ path: path.join(evidenceDirectory, `person-validation-${width}px.png`), fullPage: true });
      await selectExistingPerson(page, personDoc);
      await page.getByRole('button', { name: 'Registrar solicitud' }).click();
      await expect(page.getByText('Ingresa los ingresos mensuales.')).toBeVisible();
      await checkNoHorizontalOverflow(page, width, 'financial-validation-message');
      if (width < 1440) await page.screenshot({ path: path.join(evidenceDirectory, `application-validation-${width}px.png`), fullPage: true });
      await page.goto('/records?tab=applications');
      await page.getByRole('button', { name: 'Eliminar todas' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await checkNoHorizontalOverflow(page, width, 'delete-confirmation-dialog');
      await page.getByRole('button', { name: 'Cancelar' }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
    }
    await page.setViewportSize({ width: 360, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible();
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await expect(page.getByRole('link', { name: 'Personas y solicitudes', exact: true })).toBeVisible();
  });

  await test.step('E2E-017: Backend impide eliminar persona asociada a solicitudes', async () => {
    await page.goto('/records');
    const row = page.getByRole('row').filter({ hasText: personDoc });
    await row.getByRole('button', { name: /Eliminar persona/ }).click();
    await page.getByRole('button', { name: 'Eliminar registro' }).click();
    await expect(page.getByText('No se pudo completar la operación.')).toBeVisible();
    await expect(row).toBeVisible();
  });

  await test.step('E2E-018: elimina solicitud y conserva persona asociada', async () => {
    await page.goto('/records?tab=applications');
    const row = page.getByRole('row').filter({ hasText: personDoc });
    await row.getByRole('button', { name: /Eliminar solicitud/ }).click();
    await page.getByRole('button', { name: 'Eliminar registro' }).click();
    await expect(row).toHaveCount(0);
    await page.goto('/records');
    await expect(page.getByRole('row').filter({ hasText: personDoc })).toBeVisible();
  });

  await test.step('E2E-019: elimina persona sin solicitudes asociadas', async () => {
    await page.goto('/records');
    const row = page.getByRole('row').filter({ hasText: personDoc });
    await row.getByRole('button', { name: /Eliminar persona/ }).click();
    await page.getByRole('button', { name: 'Eliminar registro' }).click();
    await expect(row).toHaveCount(0);
  });

  await test.step('E2E-020: cancelar eliminación masiva no modifica datos', async () => {
    await page.goto('/records?tab=applications');
    const countBefore = await page.getByRole('row').count();
    await expect(page.getByRole('row').filter({ hasText: newApplicationPersonDoc })).toBeVisible();
    await page.getByRole('button', { name: 'Eliminar todas' }).click();
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.getByRole('row')).toHaveCount(countBefore);
  });

  await test.step('E2E-021/022: confirma eliminación de todas las solicitudes y conserva personas', async () => {
    await page.getByRole('button', { name: 'Eliminar todas' }).click();
    await page.getByRole('button', { name: 'Eliminar todas' }).last().click();
    await expect(page.getByText('Aún no hay solicitudes registradas')).toBeVisible();
    await page.goto('/records');
    await expect(page.getByRole('row').filter({ hasText: newApplicationPersonDoc })).toBeVisible();
  });

  await test.step('E2E-023: comprueba estados vacíos de personas y solicitudes', async () => {
    await page.goto('/records');
    const row = page.getByRole('row').filter({ hasText: newApplicationPersonDoc });
    await row.getByRole('button', { name: /Eliminar persona/ }).click();
    await page.getByRole('button', { name: 'Eliminar registro' }).click();
    await expect(page.getByText('Aún no hay personas registradas')).toBeVisible();
    await page.goto('/records?tab=applications');
    await expect(page.getByText('Aún no hay solicitudes registradas')).toBeVisible();
  });

  await test.step('E2E-024: caída de conectividad muestra error español recuperable', async () => {
    await page.route('**/api/applications', (route) => route.abort('failed'));
    await page.goto('/');
    await expect(page.getByText('No se pudo consultar el Backend.')).toBeVisible();
    await page.unrouteAll();
  });

  await test.step('Prepara registro ficticio para E2E-025 (persistencia tras reinicio)', async () => {
    await submitPerson(page, '9000042025', 'Persistencia QA');
    await expect(page).toHaveURL(/\/records\?tab=people/);
    await expect(page.getByText('Persistencia QA Prueba Integral', { exact: true })).toBeVisible();
  });

  expect(pageErrors, 'Unexpected browser page errors').toEqual([]);
  expect(consoleErrors.filter((message) => !message.includes('Failed to load resource')), 'Unexpected browser console errors').toEqual([]);
});
