import { expect, test } from '@playwright/test';

test('E2E-025: el registro continúa disponible después de reiniciar Backend y volver a cargarlo', async ({ page }) => {
  test.skip(process.env.E2E_PERSISTENCE_AFTER_RESTART !== 'true', 'Este escenario se ejecuta después del reinicio real del Backend.');
  await page.goto('/records');
  const row = page.getByRole('row').filter({ hasText: '9000042025' });
  await expect(row).toBeVisible();
  await row.getByRole('link', { name: 'Ver / editar' }).click();
  await expect(page.getByRole('heading', { name: 'Persistencia QA Prueba Integral' })).toBeVisible();
});
