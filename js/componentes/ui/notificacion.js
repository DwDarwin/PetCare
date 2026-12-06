import { escaparHtml, qs } from '../../utilidades/dom.js';

const ICONOS = {
  info: 'bi-info-circle',
  exito: 'bi-check-circle',
  error: 'bi-exclamation-circle',
};

function obtenerContenedor() {
  let contenedor = qs('#contenedor-notificaciones');

  if (!contenedor) {
    contenedor = document.createElement('div');
    contenedor.id = 'contenedor-notificaciones';
    contenedor.setAttribute('aria-live', 'polite');
    document.body.appendChild(contenedor);
  }

  return contenedor;
}

export function mostrarNotificacion(mensaje, tipo = 'info', duracion = 3800) {
  const contenedor = obtenerContenedor();
  const icono = ICONOS[tipo] ?? ICONOS.info;
  const elemento = document.createElement('div');
  elemento.className = `notificacion notificacion--${tipo}`;
  elemento.setAttribute('role', 'status');
  elemento.innerHTML = `
    <i class="bi ${icono}" aria-hidden="true"></i>
    <p>${escaparHtml(mensaje)}</p>
    <button class="notificacion__cerrar" type="button" aria-label="Cerrar notificación">
      <i class="bi bi-x-lg" aria-hidden="true"></i>
    </button>
  `;

  contenedor.appendChild(elemento);

  const cerrar = () => {
    elemento.remove();
  };

  elemento.querySelector('.notificacion__cerrar')?.addEventListener('click', cerrar);
  window.setTimeout(cerrar, duracion);

  return elemento;
}
