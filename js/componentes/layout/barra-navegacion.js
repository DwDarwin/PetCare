import { RUTAS } from '../../config.js';
import { cerrarSesion, usuarioActual } from '../../nucleo/sesion.js';
import { escaparHtml, qs } from '../../utilidades/dom.js';
import { obtenerIniciales } from '../../utilidades/formato.js';
import { mostrarNotificacion } from '../ui/notificacion.js';

function claseActiva(pagina, actual) {
  return pagina === actual ? 'activo' : '';
}

export function renderizarBarraNavegacion(contenedor = qs('#barra-navegacion')) {
  if (!contenedor) return;

  const usuario = usuarioActual();
  const pagina = document.body.dataset.pagina ?? '';
  const rutaPanel = usuario?.rol === 'profesional' ? RUTAS.panelProfesional : RUTAS.panelFamilia;

  const enlacesPrincipales = `
    <li><a class="menu-principal__enlace ${claseActiva('inicio', pagina)}" href="${RUTAS.inicio}">Inicio</a></li>
    <li><a class="menu-principal__enlace" href="${RUTAS.inicio}#servicios">Servicios</a></li>
    <li><a class="menu-principal__enlace ${claseActiva('profesionales', pagina)}" href="${RUTAS.profesionales}">Catálogo</a></li>
    <li><a class="menu-principal__enlace" href="${RUTAS.acceso}?rol=profesional">Para profesionales</a></li>
  `;

  const accionesEscritorio = usuario
    ? `
      <a class="boton boton--contorno boton--sm solo-escritorio" href="${rutaPanel}">Mi panel</a>
      <div class="dropdown">
        <button class="avatar-menu" type="button" data-bs-toggle="dropdown" aria-expanded="false">
          <span class="avatar">${escaparHtml(obtenerIniciales(usuario.nombre))}</span>
          <span class="solo-escritorio">${escaparHtml(usuario.nombre.split(' ')[0])}</span>
          <i class="bi bi-chevron-down solo-escritorio" aria-hidden="true"></i>
        </button>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><span class="dropdown-header">${escaparHtml(usuario.nombre)}</span></li>
          <li><a class="dropdown-item" href="${rutaPanel}"><i class="bi bi-grid"></i> Mi panel</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><button class="dropdown-item" type="button" data-cerrar-sesion><i class="bi bi-box-arrow-right"></i> Cerrar sesión</button></li>
        </ul>
      </div>
    `
    : `
      <a class="menu-principal__enlace solo-escritorio" href="${RUTAS.acceso}">Iniciar sesión</a>
      <a class="boton boton--primario boton--sm solo-escritorio" href="${RUTAS.profesionales}">Encontrar cuidado</a>
    `;

  const accionesMovil = usuario
    ? `
      <a class="boton boton--primario boton--bloque" href="${rutaPanel}">Mi panel</a>
      <button class="boton boton--contorno boton--bloque" type="button" data-cerrar-sesion> Cerrar sesión</button>
    `
    : `
      <a class="boton boton--primario boton--bloque" href="${RUTAS.acceso}">Iniciar sesión</a>
      <a class="boton boton--contorno boton--bloque" href="${RUTAS.profesionales}">Encontrar cuidado</a>
    `;

  contenedor.innerHTML = `
    <nav class="barra-navegacion" aria-label="Navegación principal">
      <div class="contenedor barra-navegacion__contenido">
        <a class="marca" href="${RUTAS.inicio}" aria-label="Petcare, ir al inicio">
          <img src="/assets/img/marca/isotipo-petcare.svg" alt="" width="40" height="40">
          <span class="marca__texto">petcare</span>
        </a>

        <ul class="menu-principal">
          ${enlacesPrincipales}
        </ul>

        <div class="acciones-navbar">
          ${accionesEscritorio}
          <button class="boton-menu" type="button" data-bs-toggle="offcanvas" data-bs-target="#menu-movil" aria-controls="menu-movil" aria-label="Abrir menú">
            <i class="bi bi-list" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </nav>

    <div class="offcanvas offcanvas-end" tabindex="-1" id="menu-movil" aria-labelledby="menu-movil-titulo">
      <div class="offcanvas-header">
        <h2 class="offcanvas-title h5" id="menu-movil-titulo">Menú</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar menú"></button>
      </div>
      <div class="offcanvas-body">
        <nav aria-label="Navegación móvil">
          <a class="menu-movil__enlace" href="${RUTAS.inicio}">Inicio <i class="bi bi-arrow-right"></i></a>
          <a class="menu-movil__enlace" href="${RUTAS.inicio}#servicios">Servicios <i class="bi bi-arrow-right"></i></a>
          <a class="menu-movil__enlace" href="${RUTAS.profesionales}">Catálogo <i class="bi bi-arrow-right"></i></a>
          <a class="menu-movil__enlace" href="${RUTAS.acceso}?rol=profesional">Para profesionales <i class="bi bi-arrow-right"></i></a>
        </nav>
        <div class="menu-movil__acciones">
          ${accionesMovil}
        </div>
      </div>
    </div>
  `;

  contenedor.querySelectorAll('[data-cerrar-sesion]').forEach((boton) => {
    boton.addEventListener('click', () => {
      cerrarSesion();
      mostrarNotificacion('Sesión cerrada. Hasta pronto.', 'exito');
      window.setTimeout(() => {
        window.location.href = RUTAS.inicio;
      }, 450);
    });
  });
}
