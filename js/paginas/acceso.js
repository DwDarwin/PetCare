import { RUTAS } from '../config.js';
import {
  cerrarSesion,
  iniciarSesion,
  obtenerRutaPanel,
  registrarUsuario,
  usuarioActual,
} from '../nucleo/sesion.js';
import { qs, qsa } from '../utilidades/dom.js';
import {
  esCorreoValido,
  limpiarErrores,
  mostrarErrorCampo,
  obtenerCampo,
  validarConfirmacion,
  validarContrasena,
  validarRequerido,
} from '../utilidades/validaciones.js';
import { mostrarNotificacion } from '../componentes/ui/notificacion.js';

const parametros = new URLSearchParams(window.location.search);
const retornoParametro = parametros.get('retorno');
const rolParametro = parametros.get('rol');
const retorno =
  retornoParametro && retornoParametro.startsWith('/') && !retornoParametro.startsWith('//')
    ? retornoParametro
    : null;

function redirigirDespuesDeEntrar(usuario) {
  window.location.href = retorno ?? obtenerRutaPanel(usuario.rol);
}

function mostrarAlertaSesion() {
  const contenedor = qs('#alerta-sesion');
  const usuario = usuarioActual();
  if (!contenedor || !usuario) return;

  contenedor.innerHTML = `
    <div class="alerta alerta--exito">
      <i class="bi bi-check-circle" aria-hidden="true"></i>
      <div class="flex-grow-1">
        <p><strong>Ya tienes una sesión activa como ${usuario.nombre}.</strong></p>
        <p class="mb-2">Puedes ir a tu panel o cerrar sesión para entrar con otra cuenta.</p>
        <div class="d-flex flex-wrap gap-2">
          <a class="boton boton--primario boton--sm" href="${obtenerRutaPanel(usuario.rol)}">Ir a mi panel</a>
          <button class="boton boton--contorno boton--sm" type="button" data-cerrar-sesion-acceso>Cerrar sesión</button>
        </div>
      </div>
    </div>
  `;

  contenedor.querySelector('[data-cerrar-sesion-acceso]')?.addEventListener('click', () => {
    cerrarSesion();
    mostrarNotificacion('Sesión cerrada.', 'exito');
    window.setTimeout(() => window.location.reload(), 500);
  });
}

function configurarVerContrasena() {
  qsa('[data-ver-contrasena]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const objetivo = qs(`#${boton.dataset.verContrasena}`);
      if (!objetivo) return;
      const esTexto = objetivo.type === 'text';
      objetivo.type = esTexto ? 'password' : 'text';
      const icono = boton.querySelector('i');
      if (icono) icono.className = `bi ${esTexto ? 'bi-eye' : 'bi-eye-slash'}`;
      boton.setAttribute('aria-label', esTexto ? 'Mostrar contraseña' : 'Ocultar contraseña');
    });
  });
}

function configurarLogin() {
  const formulario = qs('#formulario-login');
  if (!formulario) return;

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limpiarErrores(formulario);

    const correo = qs('#login-correo', formulario);
    const contrasena = qs('#login-contrasena', formulario);
    let valido = true;

    if (!esCorreoValido(correo.value)) {
      mostrarErrorCampo(obtenerCampo(correo), 'Escribe un correo electrónico válido.');
      valido = false;
    }

    if (!validarRequerido(contrasena.value)) {
      mostrarErrorCampo(obtenerCampo(contrasena), 'Escribe tu contraseña.');
      valido = false;
    }

    if (!valido) return;

    const resultado = iniciarSesion(correo.value, contrasena.value);

    if (!resultado.ok) {
      const alerta = qs('#error-login');
      if (alerta) {
        alerta.hidden = false;
        alerta.innerHTML = `<i class="bi bi-exclamation-circle" aria-hidden="true"></i><p>${resultado.mensaje}</p>`;
      }
      mostrarNotificacion(resultado.mensaje, 'error');
      return;
    }

    mostrarNotificacion(`¡Hola de nuevo, ${resultado.usuario.nombre.split(' ')[0]}!`, 'exito');
    window.setTimeout(() => redirigirDespuesDeEntrar(resultado.usuario), 500);
  });
}

function configurarRegistro() {
  const formulario = qs('#formulario-registro');
  if (!formulario) return;

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    limpiarErrores(formulario);

    const nombre = qs('#registro-nombre', formulario);
    const correo = qs('#registro-correo', formulario);
    const contrasena = qs('#registro-contrasena', formulario);
    const confirmacion = qs('#registro-confirmar', formulario);
    const terminos = qs('#registro-terminos', formulario);
    const rol = qs('[name="rol-registro"]:checked', formulario)?.value ?? 'familia';
    let valido = true;

    if (!validarRequerido(nombre.value) || nombre.value.trim().length < 3) {
      mostrarErrorCampo(obtenerCampo(nombre), 'Escribe tu nombre y apellidos.');
      valido = false;
    }

    if (!esCorreoValido(correo.value)) {
      mostrarErrorCampo(obtenerCampo(correo), 'Escribe un correo electrónico válido.');
      valido = false;
    }

    const fuerza = validarContrasena(contrasena.value);
    if (!fuerza.valida) {
      mostrarErrorCampo(obtenerCampo(contrasena), fuerza.errores.join(' '));
      valido = false;
    }

    if (!validarConfirmacion(contrasena.value, confirmacion.value)) {
      mostrarErrorCampo(obtenerCampo(confirmacion), 'Las contraseñas no coinciden.');
      valido = false;
    }

    if (!terminos.checked) {
      mostrarNotificacion('Debes aceptar los términos y la política de privacidad.', 'error');
      valido = false;
    }

    if (!valido) return;

    const resultado = registrarUsuario({
      nombre: nombre.value,
      correo: correo.value,
      contrasena: contrasena.value,
      rol,
    });

    if (!resultado.ok) {
      const alerta = qs('#error-registro');
      if (alerta) {
        alerta.hidden = false;
        alerta.innerHTML = `<i class="bi bi-exclamation-circle" aria-hidden="true"></i><p>${resultado.mensaje}</p>`;
      }
      mostrarNotificacion(resultado.mensaje, 'error');
      return;
    }

    mostrarNotificacion('¡Tu cuenta está lista! Bienvenido a Petcare.', 'exito');
    window.setTimeout(() => redirigirDespuesDeEntrar(resultado.usuario), 700);
  });
}

function configurarAccesoGoogle() {
  qsa('[data-google]').forEach((enlace) => {
    enlace.addEventListener('click', (evento) => {
      evento.preventDefault();
      mostrarNotificacion('El acceso con Google estará disponible próximamente.', 'info');
    });
  });
}

if (rolParametro === 'profesional') {
  const opcionProfesional = qs('#rol-profesional');
  if (opcionProfesional) opcionProfesional.checked = true;
}

mostrarAlertaSesion();
configurarVerContrasena();
configurarLogin();
configurarRegistro();
configurarAccesoGoogle();
