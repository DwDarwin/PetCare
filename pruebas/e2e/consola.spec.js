import { expect, test } from '@playwright/test';
import { CREDENCIALES_DEMO } from '../../js/config.js';

async function iniciarSesion(page, rol) {
  const { correo, contrasena } = CREDENCIALES_DEMO[rol];

  await page.goto('/acceso.html');
  await page.fill('#login-correo', correo);
  await page.fill('#login-contrasena', contrasena);
  await page.getByRole('button', { name: /Iniciar sesión/ }).click();
}

function vigilarErrores(page) {
  const errores = [];

  page.on('pageerror', (error) => errores.push(error.message));
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error' && !mensaje.text().includes('Failed to load resource')) {
      errores.push(mensaje.text());
    }
  });

  return errores;
}

const paginasPublicas = [
  '/inicio.html',
  '/profesionales.html',
  '/servicio.html?id=pro-ana',
  '/acceso.html',
];

for (const ruta of paginasPublicas) {
  test(`sin errores de JavaScript en ${ruta}`, async ({ page }) => {
    const errores = vigilarErrores(page);

    await page.goto(ruta);
    await page.waitForTimeout(800);

    expect(errores).toEqual([]);
  });
}

test('sin errores de JavaScript en los paneles', async ({ page }) => {
  const errores = vigilarErrores(page);

  await iniciarSesion(page, 'familia');
  await expect(page).toHaveURL(/panel-familia\.html/);
  await page.locator('[data-tab="mascotas"]').click();
  await page.locator('[data-tab="resumen"]').click();

  await iniciarSesion(page, 'profesional');
  await expect(page).toHaveURL(/panel-profesional\.html/);
  await page.locator('[data-tab="solicitudes"]').click();
  await page.locator('[data-tab="resumen"]').click();

  expect(errores).toEqual([]);
});
