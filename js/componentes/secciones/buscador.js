import { RUTAS } from '../../config.js';
import { obtenerServicios } from '../../datos/repositorios/servicios.repositorio.js';
import { escaparHtml, qs } from '../../utilidades/dom.js';

export function renderizarBuscador(
  contenedor,
  { valoresIniciales = {}, alBuscar = null } = {},
) {
  if (!contenedor) return;

  const servicios = obtenerServicios();
  const opciones = servicios
    .map(
      (servicio) =>
        `<option value="${servicio.id}" ${valoresIniciales.servicio === servicio.id ? 'selected' : ''}>${escaparHtml(servicio.titulo)}</option>`,
    )
    .join('');

  const controlServicio = `
    <select class="buscador__control" id="buscar-servicio" name="servicio">
      <option value="">Todos los servicios</option>
      ${opciones}
    </select>
  `;

  const controlUbicacion = `
    <input
      class="buscador__control"
      id="buscar-ubicacion"
      name="ubicacion"
      type="text"
      value="${escaparHtml(valoresIniciales.ubicacion ?? '')}"
      placeholder="Bogotá D.C."
      autocomplete="address-level2"
    >
  `;

  const campoServicio = `
    <div class="buscador__campo">
      <label class="buscador__etiqueta" for="buscar-servicio">Servicio</label>
      <div class="buscador__control-envoltura">
        <svg class="buscador__icono" viewBox="0 0 64 64" width="18" height="18" aria-hidden="true" focusable="false">
          <g fill="currentColor">
            <ellipse cx="20" cy="23" rx="4.8" ry="6.2" transform="rotate(-20 20 23)" />
            <ellipse cx="32" cy="18" rx="4.8" ry="6.4" />
            <ellipse cx="44" cy="23" rx="4.8" ry="6.2" transform="rotate(20 44 23)" />
            <ellipse cx="51" cy="35" rx="4.5" ry="5.7" transform="rotate(35 51 35)" />
            <path d="M32 30c-7 0-12.7 5.4-12.7 11.5 0 4.6 3.5 7.6 7.9 7.6 1.8 0 3.3-.6 4.8-.6s3 .6 4.8.6c4.4 0 7.9-3 7.9-7.6C44.7 35.4 39 30 32 30Z" />
          </g>
        </svg>
        ${controlServicio}
      </div>
    </div>
  `;

  const campoUbicacion = `
    <div class="buscador__campo">
      <label class="buscador__etiqueta" for="buscar-ubicacion">Ubicación</label>
      <div class="buscador__control-envoltura">
        <i class="bi bi-geo-alt" aria-hidden="true"></i>
        ${controlUbicacion}
      </div>
    </div>
  `;

  const campoAccion = `
    <div class="buscador__campo buscador__campo--accion">
      <span class="buscador__etiqueta">Tu próximo buen día</span>
      <button class="boton boton--claro buscador__boton" type="submit">
        Buscar profesionales <i class="bi bi-search" aria-hidden="true"></i>
      </button>
    </div>
  `;

  contenedor.innerHTML = `
    <form class="buscador buscador--listado" data-buscador novalidate>
      ${campoServicio}
      ${campoUbicacion}
      ${campoAccion}
    </form>
  `;

  const formulario = qs('[data-buscador]', contenedor);
  const selectorServicio = qs('#buscar-servicio', contenedor);

  if (selectorServicio) {
    const sincronizarColorServicio = () => {
      selectorServicio.classList.toggle('buscador__control--vacio', !selectorServicio.value);
    };
    sincronizarColorServicio();
    selectorServicio.addEventListener('change', sincronizarColorServicio);
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const filtros = {
      servicio: String(datos.get('servicio') ?? ''),
      ubicacion: String(datos.get('ubicacion') ?? '').trim(),
      fecha: String(datos.get('fecha') ?? ''),
    };

    if (typeof alBuscar === 'function') {
      alBuscar(filtros);
      return;
    }

    const parametros = new URLSearchParams();
    if (filtros.servicio) parametros.set('servicio', filtros.servicio);
    if (filtros.ubicacion) parametros.set('ubicacion', filtros.ubicacion);
    if (filtros.fecha) parametros.set('fecha', filtros.fecha);

    const consulta = parametros.toString();
    window.location.href = `${RUTAS.profesionales}${consulta ? `?${consulta}` : ''}`;
  });
}
