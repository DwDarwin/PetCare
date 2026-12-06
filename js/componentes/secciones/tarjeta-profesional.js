import { RUTAS } from '../../config.js';
import { alternarFavorito, esFavorito } from '../../datos/repositorios/favoritos.repositorio.js';
import { obtenerServicios } from '../../datos/repositorios/servicios.repositorio.js';
import { usuarioActual } from '../../nucleo/sesion.js';
import { escaparHtml } from '../../utilidades/dom.js';
import { formatearDistancia, formatearMoneda } from '../../utilidades/formato.js';
import { mostrarNotificacion } from '../ui/notificacion.js';
import { renderizarValoracion } from '../ui/valoracion.js';

const raicesInicializadas = new WeakSet();

function iconoServicio(profesional) {
  const servicio = obtenerServicios().find((item) => item.id === profesional.tipoServicio);
  return servicio?.icono ?? 'bi-briefcase';
}

function insignias(profesional) {
  const elementos = [];
  if (profesional.masReservado) {
    elementos.push('<span class="insignia">Más reservada</span>');
  }
  if (profesional.verificado) {
    elementos.push(
      '<span class="insignia insignia--clara"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> Verificado</span>',
    );
  }
  return elementos.join('');
}

export function renderizarTarjetaProfesional(profesional, { usuarioId = null } = {}) {
  const favorito = usuarioId ? esFavorito(usuarioId, profesional.id) : false;
  const urlDetalle = `${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}`;

  return `
    <article class="tarjeta tarjeta-profesional" data-profesional="${escaparHtml(profesional.id)}">
      <div class="tarjeta-profesional__media">
        <img src="${escaparHtml(profesional.imagen)}" alt="${escaparHtml(profesional.nombre)}" loading="lazy">
        <div class="tarjeta-profesional__insignias">${insignias(profesional)}</div>
        <button
          class="tarjeta-profesional__favorito ${favorito ? 'activo' : ''}"
          type="button"
          data-favorito="${escaparHtml(profesional.id)}"
          aria-label="${favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}"
          aria-pressed="${favorito}"
        >
          <i class="bi ${favorito ? 'bi-heart-fill' : 'bi-heart'}" aria-hidden="true"></i>
        </button>
      </div>

      <div class="tarjeta-profesional__cuerpo">
        <p class="tarjeta-profesional__servicio">
          <i class="bi ${iconoServicio(profesional)}" aria-hidden="true"></i>${escaparHtml(profesional.especialidad)}
        </p>
        <h3 class="tarjeta-profesional__nombre">
          <a href="${urlDetalle}">${escaparHtml(profesional.nombre)}</a>
        </h3>
        <p class="tarjeta-profesional__ubicacion">
          ${escaparHtml(profesional.zona)} · ${escaparHtml(formatearDistancia(profesional.distanciaKm))}
        </p>
        ${renderizarValoracion(profesional.valoracion, profesional.opiniones)}
      </div>

      <div class="tarjeta-profesional__pie">
        <div>
          <span class="precio">${escaparHtml(formatearMoneda(profesional.precio))}</span>
          <span class="precio__unidad">/ ${escaparHtml(profesional.unidadPrecio)}</span>
        </div>
        <a class="boton boton--primario boton--sm" href="${urlDetalle}">Ver perfil</a>
      </div>
    </article>
  `;
}

export function renderizarTarjetasProfesionales(profesionales, opciones = {}) {
  return profesionales.map((profesional) => renderizarTarjetaProfesional(profesional, opciones)).join('');
}

export function inicializarFavoritos(raiz = document) {
  if (raicesInicializadas.has(raiz)) return;
  raicesInicializadas.add(raiz);

  raiz.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-favorito]');
    if (!boton) return;

    const usuario = usuarioActual();
    if (!usuario) {
      mostrarNotificacion('Inicia sesión para guardar tus favoritos.', 'info');
      const retorno = `${window.location.pathname}${window.location.search}`;
      window.setTimeout(() => {
        window.location.href = `${RUTAS.acceso}?retorno=${encodeURIComponent(retorno)}`;
      }, 700);
      return;
    }

    if (usuario.rol !== 'familia') {
      mostrarNotificacion('Solo las cuentas de familia pueden guardar favoritos.', 'info');
      return;
    }

    const profesionalId = boton.dataset.favorito;
    const agregado = alternarFavorito(usuario.id, profesionalId);
    boton.classList.toggle('activo', agregado);
    boton.setAttribute('aria-pressed', String(agregado));
    boton.setAttribute('aria-label', agregado ? 'Quitar de favoritos' : 'Guardar en favoritos');
    const icono = boton.querySelector('i');
    if (icono) {
      icono.className = `bi ${agregado ? 'bi-heart-fill' : 'bi-heart'}`;
    }

    mostrarNotificacion(
      agregado ? 'Guardado en tus favoritos.' : 'Eliminado de tus favoritos.',
      agregado ? 'exito' : 'info',
    );
  });
}
