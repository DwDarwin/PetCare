export const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function esCorreoValido(correo) {
  return REGEX_CORREO.test(String(correo ?? '').trim());
}

export function validarContrasena(contrasena) {
  const valor = String(contrasena ?? '');
  const errores = [];

  if (valor.length < 8) errores.push('Debe tener al menos 8 caracteres.');
  if (!/[A-ZÁÉÍÓÚÜÑ]/.test(valor)) errores.push('Debe incluir una mayúscula.');
  if (!/[0-9]/.test(valor)) errores.push('Debe incluir un número.');
  if (!/[^A-Za-z0-9]/.test(valor)) errores.push('Debe incluir un símbolo.');

  return {
    valida: errores.length === 0,
    errores,
  };
}

export function validarConfirmacion(contrasena, confirmacion) {
  return String(contrasena ?? '') === String(confirmacion ?? '');
}

export function validarRequerido(valor) {
  return String(valor ?? '').trim().length > 0;
}

export function limpiarErrorCampo(campo) {
  if (!campo) return;
  campo.classList.remove('campo--error');
  const error = campo.querySelector('[data-error]');
  if (error) error.textContent = '';
  const control = campo.querySelector('.campo__control');
  if (control) control.removeAttribute('aria-invalid');
}

export function mostrarErrorCampo(campo, mensaje) {
  if (!campo) return;
  campo.classList.add('campo--error');
  const error = campo.querySelector('[data-error]');
  if (error) error.textContent = mensaje;
  const control = campo.querySelector('.campo__control');
  if (control) control.setAttribute('aria-invalid', 'true');
}

export function limpiarErrores(formulario) {
  formulario.querySelectorAll('.campo').forEach((campo) => limpiarErrorCampo(campo));
}

export function enfocarPrimerError(formulario) {
  const campo = formulario.querySelector('.campo--error .campo__control');
  if (campo) campo.focus();
}

export function obtenerCampo(control) {
  return control?.closest('.campo') ?? null;
}
