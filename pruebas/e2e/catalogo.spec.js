import { expect, test } from '@playwright/test';

test.describe('Catálogo de profesionales', () => {
  test('filtra por categoría de servicio', async ({ page }) => {
    await page.goto('/profesionales.html');
    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(6);

    await page.locator('[data-categoria="veterinaria"]').click();

    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(1);
    await expect(page.locator('#rejilla-resultados')).toContainText('Clínica Huellas');
  });

  test('filtra por tipo de mascota', async ({ page }) => {
    await page.goto('/profesionales.html');

    await page.locator('.opcion-pildora', { hasText: 'Gatos' }).click();

    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(4);
  });

  test('busca por zona y permite limpiar los filtros', async ({ page }) => {
    await page.goto('/profesionales.html');

    await page.fill('#buscar-ubicacion', 'Chicó');
    await page.getByRole('button', { name: /Buscar profesionales/ }).click();

    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(1);
    await expect(page.locator('#rejilla-resultados')).toContainText('Ana Torres');

    await page.locator('[data-limpiar-filtros]').click();
    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(6);
  });

  test('abre el detalle de un profesional', async ({ page }) => {
    await page.goto('/profesionales.html');

    await page.locator('.tarjeta-profesional__nombre a').first().click();

    await expect(page).toHaveURL(/servicio\.html\?id=/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#tarjeta-reserva')).toContainText('Solicitar servicio');
  });
});
