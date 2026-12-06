import { CLAVES, RUTAS } from '../config.js';
import { obtenerProfesionalPorId } from '../datos/repositorios/profesionales.repositorio.js';
import { obtenerServicioPorId } from '../datos/repositorios/servicios.repositorio.js';
import { alternarFavorito, esFavorito } from '../datos/repositorios/favoritos.repositorio.js';
import { usuarioActual } from '../nucleo/sesion.js';
import { leer } from '../nucleo/almacenamiento.js';
import { escaparHtml, qs } from '../utilidades/dom.js';
import { formatearMoneda } from '../utilidades/formato.js';
import { renderizarTarjetaReserva } from '../componentes/secciones/tarjeta-reserva.js';
import { mostrarNotificacion } from '../componentes/ui/notificacion.js';
import { renderizarValoracion } from '../componentes/ui/valoracion.js';

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');
const profesional = id ? obtenerProfesionalPorId(id) : null;

function renderizarNoEncontrado() {
  const contenido = qs('#contenido');
  if (!contenido) return;

  contenido.innerHTML = `
    <section class="seccion">
      <div class="contenedor">
        <div class="estado-vacio">
          <i class="bi bi-search" aria-hidden="true"></i>
          <h1 class="h3">No encontramos este perfil</h1>
          <p>El enlace puede estar incompleto o el profesional ya no está disponible.</p>
          <a class="boton boton--primario" href="${RUTAS.profesionales}">Ver todos los profesionales</a>
        </div>
      </div>
    </section>
  `;
}

if (!profesional) {
  renderizarNoEncontrado();
} else {
  const servicio = obtenerServicioPorId(profesional.tipoServicio);
  const usuario = usuarioActual();
  const favorito = usuario?.rol === 'familia' ? esFavorito(usuario.id, profesional.id) : false;
  const intencion = leer(CLAVES.intencionReserva);
  const intencionValida = intencion?.profesionalId === profesional.id ? intencion : null;

  document.title = `${profesional.nombre} · Petcare`;

  const migas = qs('#migas-servicio');
  if (migas) {
    migas.innerHTML = `
      <li><a href="${RUTAS.inicio}">Inicio</a></li>
      <li><a href="${RUTAS.profesionales}">Servicios</a></li>
      <li><a href="${RUTAS.profesionales}?servicio=${encodeURIComponent(profesional.tipoServicio)}">${escaparHtml(servicio?.nombre ?? 'Servicios')}</a></li>
      <li>${escaparHtml(profesional.nombre)}</li>
    `;
  }

  const etiqueta = qs('#etiqueta-servicio');
  if (etiqueta) {
    etiqueta.textContent = `${servicio?.titulo ?? profesional.especialidad} · Cuidado con confianza`;
  }

  const titulo = qs('#titulo-servicio');
  if (titulo) titulo.textContent = profesional.especialidad;

  const texto = qs('#texto-servicio');
  if (texto) texto.textContent = 'Un cuidado a su ritmo. Tranquilidad para ti.';

  const enlaceVolver = qs('#enlace-volver');
  if (enlaceVolver) {
    enlaceVolver.href = `${RUTAS.profesionales}?servicio=${encodeURIComponent(profesional.tipoServicio)}`;
  }

  const galeria = qs('#galeria-servicio');
  if (galeria) {
    galeria.innerHTML = `
      <img src="${escaparHtml(profesional.imagen)}" alt="${escaparHtml(profesional.nombre)}">
      <div class="galeria-servicio__insignias">
        ${profesional.masReservado ? '<span class="insignia">Más reservada</span>' : ''}
        ${profesional.verificado ? '<span class="insignia insignia--clara"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> Verificado</span>' : ''}
      </div>
      <button
        class="galeria-servicio__favorito ${favorito ? 'activo' : ''}"
        type="button"
        data-favorito-servicio
        aria-label="${favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}"
        aria-pressed="${favorito}"
      >
        <i class="bi ${favorito ? 'bi-heart-fill' : 'bi-heart'}" aria-hidden="true"></i>
      </button>
    `;
  }

  const sobre = qs('#sobre-servicio');
  if (sobre) {
    sobre.innerHTML = `
      <h2 class="detalle-seccion__titulo">Sobre este servicio</h2>
      <p class="detalle-seccion__texto">${escaparHtml(profesional.descripcion)}</p>
      <p class="detalle-seccion__texto">Incluye recogida y regreso a domicilio, un paseo individual de 60 minutos y fotos al terminar para que sepas cómo estuvo su día.</p>
      <hr class="separador">
      <h3 class="h5 mb-3">¿Qué incluye?</h3>
      <ul class="lista-incluye">
        ${profesional.incluye
          .map(
            (item) => `
              <li class="incluye-item">
                <i class="bi ${escaparHtml(item.icono)}" aria-hidden="true"></i>
                <strong>${escaparHtml(item.titulo)}</strong>
                <span>${escaparHtml(item.detalle)}</span>
              </li>
            `,
          )
          .join('')}
      </ul>
      <div class="nota-servicio">
        <strong>Prepara su próximo buen día.</strong><br>
        Ten a mano su correa o arnés y cuéntale a ${escaparHtml(profesional.nombre.split(' ')[0])} sus rutinas y cuidados especiales.
      </div>
    `;
  }

  const cuidador = qs('#perfil-cuidador');
  if (cuidador) {
    cuidador.innerHTML = `
      <h2 class="detalle-seccion__titulo">Conoce a tu cuidador</h2>
      <div class="perfil-cuidador">
        <div class="perfil-cuidador__avatar">
          <img src="${escaparHtml(profesional.imagen)}" alt="${escaparHtml(profesional.nombre)}">
        </div>
        <div>
          <h3 class="perfil-cuidador__nombre">${escaparHtml(profesional.nombre)}</h3>
          ${renderizarValoracion(profesional.valoracion, profesional.opiniones)}
          <p class="perfil-cuidador__texto">
            ${escaparHtml(profesional.descripcion)} ${profesional.anosExperiencia > 0 ? `Cuenta con ${profesional.anosExperiencia} años de experiencia.` : ''}
          </p>
          <span class="perfil-cuidador__verificado">
            <i class="bi bi-patch-check-fill" aria-hidden="true"></i>
            ${profesional.verificado ? 'Identidad verificada por Petcare' : 'Perfil en proceso de verificación'}
          </span>
        </div>
      </div>
    `;
  }

  const botonFavorito = qs('[data-favorito-servicio]');
  botonFavorito?.addEventListener('click', () => {
    const sesion = usuarioActual();

    if (!sesion) {
      mostrarNotificacion('Inicia sesión para guardar tus favoritos.', 'info');
      const retorno = `${window.location.pathname}${window.location.search}`;
      window.setTimeout(() => {
        window.location.href = `${RUTAS.acceso}?retorno=${encodeURIComponent(retorno)}`;
      }, 700);
      return;
    }

    if (sesion.rol !== 'familia') {
      mostrarNotificacion('Solo las cuentas de familia pueden guardar favoritos.', 'info');
      return;
    }

    const agregado = alternarFavorito(sesion.id, profesional.id);
    botonFavorito.classList.toggle('activo', agregado);
    botonFavorito.setAttribute('aria-pressed', String(agregado));
    botonFavorito.setAttribute('aria-label', agregado ? 'Quitar de favoritos' : 'Guardar en favoritos');
    const icono = botonFavorito.querySelector('i');
    if (icono) icono.className = `bi ${agregado ? 'bi-heart-fill' : 'bi-heart'}`;
    mostrarNotificacion(
      agregado ? 'Guardado en tus favoritos.' : 'Eliminado de tus favoritos.',
      agregado ? 'exito' : 'info',
    );
  });

  renderizarTarjetaReserva(qs('#tarjeta-reserva'), profesional, {
    intencion: intencionValida,
  });

  const precioHero = qs('#precio-servicio');
  if (precioHero) {
    precioHero.textContent = `${formatearMoneda(profesional.precio)} / ${profesional.unidadPrecio}`;
  }
}
