import { expect, test } from '@playwright/test';
import { CREDENCIALES_DEMO } from '../../js/config.js';

test.describe('Detalle y reserva', () => {
  test('muestra la información del servicio y su cuidador', async ({ page }) => {
    await page.goto('/servicio.html?id=pro-ana');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Paseos y compañía');
    await expect(page.locator('#sobre-servicio')).toContainText('¿Qué incluye?');
    await expect(page.locator('#perfil-cuidador')).toContainText('Ana Torres');
    await expect(page.locator('#galeria-servicio img')).toBeVisible();
  });

  test('completa el flujo de reserva después de iniciar sesión', async ({ page }) => {
    await page.goto('/servicio.html?id=pro-ana');

    await page.locator('[data-dia]').nth(1).click();
    await page.locator('[data-hora]:not([disabled])').first().click();
    await page.locator('[data-solicitar]').click();

    await expect(page).toHaveURL(/acceso\.html\?retorno=/);
    await page.fill('#login-correo', CREDENCIALES_DEMO.familia.correo);
    await page.fill('#login-contrasena', CREDENCIALES_DEMO.familia.contrasena);
    await page.getByRole('button', { name: /Iniciar sesión/ }).click();

    await expect(page).toHaveURL(/servicio\.html\?id=pro-ana/);
    await page.locator('[data-hora]:not([disabled])').first().click();
    await page.locator('[data-solicitar]').click();

    await expect(page).toHaveURL(/panel-familia\.html/, { timeout: 5000 });
    await expect(page.locator('#contenido-panel')).toContainText('Próximas reservas');
  });

  test('protege los paneles cuando no hay sesión', async ({ page }) => {
    await page.goto('/panel-familia.html');

    await expect(page).toHaveURL(/acceso\.html\?retorno=/);
  });
});
