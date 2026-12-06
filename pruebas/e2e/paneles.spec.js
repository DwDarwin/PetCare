import { expect, test } from '@playwright/test';
import { CREDENCIALES_DEMO } from '../../js/config.js';

async function entrarComo(page, rol) {
  const { correo, contrasena } = CREDENCIALES_DEMO[rol];

  await page.goto('/acceso.html');
  await page.fill('#login-correo', correo);
  await page.fill('#login-contrasena', contrasena);
  await page.getByRole('button', { name: /Iniciar sesión/ }).click();
  await expect(page).toHaveURL(new RegExp(`panel-${rol}\\.html`));
}

test.describe('Panel de familia', () => {
  test('muestra el resumen y permite navegar entre pestañas', async ({ page }) => {
    await entrarComo(page, 'familia');
    await expect(page).toHaveURL(/panel-familia\.html/);

    await expect(page.locator('#pestanas-panel [data-tab]')).toHaveCount(6);
    await expect(page.locator('#contenido-panel')).toContainText('Próximas reservas');

    await page.locator('[data-tab="mascotas"]').click();
    await expect(page.locator('.tarjeta-mascota')).toHaveCount(2);

    await page.locator('[data-tab="favoritos"]').click();
    await expect(page.locator('.tarjeta-profesional')).toHaveCount(3);
  });

  test('marca un mensaje como leído', async ({ page }) => {
    await entrarComo(page, 'familia');

    await page.locator('[data-tab="mensajes"]').click();
    await expect(page.locator('.mensaje-item--nuevo')).toHaveCount(2);

    await page.locator('[data-mensaje-leido]').first().click();
    await expect(page.locator('.mensaje-item--nuevo')).toHaveCount(1);
  });
});

test.describe('Panel profesional', () => {
  test('muestra la agenda y acepta una solicitud', async ({ page }) => {
    await entrarComo(page, 'profesional');
    await expect(page).toHaveURL(/panel-profesional\.html/);

    await expect(page.locator('#pestanas-panel [data-tab]')).toHaveCount(6);
    await expect(page.locator('#contenido-panel')).toContainText('Reservas esta semana');

    await page.locator('[data-tab="solicitudes"]').click();
    const pendientes = page.locator('.solicitud-item');
    await expect(pendientes).not.toHaveCount(0);

    await pendientes.first().locator('[data-aceptar]').click();
    await expect(page.locator('#contenedor-notificaciones')).toContainText('Solicitud aceptada');
  });

  test('permite editar el perfil profesional', async ({ page }) => {
    await entrarComo(page, 'profesional');

    await page.locator('[data-tab="perfil"]').click();
    await page.fill('#perfil-nombre', 'Ana Torres');
    await page.fill('#perfil-precio', '35000');

    const recarga = page.waitForEvent('load');
    await page.getByRole('button', { name: 'Guardar perfil' }).click();
    await recarga;

    await expect(page.locator('#perfil-precio')).toHaveValue('35000');
  });
});
