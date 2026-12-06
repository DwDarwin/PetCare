import { expect, test } from '@playwright/test';

test.describe('Página de acceso', () => {
  test('los botones de Google son marcadores sin OAuth', async ({ page }) => {
    await page.goto('/acceso.html');

    const botones = page.locator('[data-google]');
    await expect(botones).toHaveCount(2);

    await botones.first().click();
    await expect(page.locator('#contenedor-notificaciones')).toContainText(
      'El acceso con Google estará disponible próximamente.',
    );
    await expect(page).toHaveURL(/acceso\.html/);
  });

  test('muestra el bloque de ayuda para iniciar sesión', async ({ page }) => {
    await page.goto('/acceso.html');

    await expect(
      page.getByText('Tu información siempre está protegida.'),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'hola@petcare.com' }).first(),
    ).toHaveAttribute('href', 'mailto:hola@petcare.com');
  });

  test('rechaza credenciales incorrectas sin salir de la página', async ({ page }) => {
    await page.goto('/acceso.html');

    await page.fill('#login-correo', 'nadie@petcare.com');
    await page.fill('#login-contrasena', 'incorrecta');
    await page.getByRole('button', { name: /Iniciar sesión/ }).click();

    await expect(page.locator('#error-login')).toContainText('Correo o contraseña incorrectos');
    await expect(page).toHaveURL(/acceso\.html/);
  });
});
