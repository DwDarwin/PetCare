import { expect, test } from '@playwright/test';

test.describe('Navegación y página de inicio', () => {
  test('muestra el heroe, servicios y profesionales destacados', async ({ page }) => {
    await page.goto('/inicio.html');

    await expect(page).toHaveTitle(/Petcare/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Ellos son familia');
    await expect(page.locator('#rejilla-servicios .tarjeta-servicio')).toHaveCount(6);
    await expect(page.locator('#rejilla-destacados .tarjeta-profesional')).toHaveCount(3);
    await expect(page.locator('#rejilla-testimonios .testimonio')).toHaveCount(3);
  });

  test('el buscador de inicio lleva al catálogo con filtros', async ({ page }) => {
    await page.goto('/inicio.html');

    await page.selectOption('#buscar-servicio', 'veterinaria');
    await page.fill('#buscar-ubicacion', 'Usaquén');
    await page.getByRole('button', { name: /Buscar cuidado/ }).click();

    await expect(page).toHaveURL(/profesionales\.html\?.*servicio=veterinaria/);
    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(1);
    await expect(page.locator('#rejilla-resultados')).toContainText('Clínica Huellas');
  });

  test('la navegación principal permite ir al catálogo', async ({ page }) => {
    await page.goto('/inicio.html');

    await page.getByRole('link', { name: 'Catálogo', exact: true }).click();
    await expect(page).toHaveURL(/profesionales\.html/);
    await expect(page.locator('#rejilla-resultados .tarjeta-profesional')).toHaveCount(6);
  });
});
