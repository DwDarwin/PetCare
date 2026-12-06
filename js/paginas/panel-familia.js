import { RUTAS } from '../config.js';
import { obtenerFavoritosDeUsuario } from '../datos/repositorios/favoritos.repositorio.js';
import { obtenerMascotaPorId, obtenerMascotasDeFamilia } from '../datos/repositorios/mascotas.repositorio.js';
import {
  contarMensajesNuevos,
  marcarMensajeLeido,
  obtenerMensajesDeUsuario,
} from '../datos/repositorios/mensajes.repositorio.js';
import { obtenerProfesionalPorId } from '../datos/repositorios/profesionales.repositorio.js';
import { obtenerReservasDeFamilia } from '../datos/repositorios/reservas.repositorio.js';
import { etiquetaEstado } from '../dominio/servicios/reservas.js';
import { actualizarUsuario, requiereRol } from '../nucleo/sesion.js';
import { escaparHtml, qs, qsa } from '../utilidades/dom.js';
import { formatearFechaLarga, formatearFecha, hoyISO } from '../utilidades/fechas.js';
import { formatearMoneda, obtenerIniciales } from '../utilidades/formato.js';
import {
  inicializarFavoritos,
  renderizarTarjetaProfesional,
} from '../componentes/secciones/tarjeta-profesional.js';
import { mostrarNotificacion } from '../componentes/ui/notificacion.js';

const PESTANAS = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'reservas', texto: 'Mis reservas' },
  { id: 'mascotas', texto: 'Mis mascotas' },
  { id: 'mensajes', texto: 'Mensajes' },
  { id: 'favoritos', texto: 'Favoritos' },
  { id: 'cuenta', texto: 'Mi cuenta' },
];

const usuario = requiereRol('familia');

if (usuario) {
  let pestanaActiva = window.location.hash.replace('#', '') || 'resumen';
  if (!PESTANAS.some((pestana) => pestana.id === pestanaActiva)) pestanaActiva = 'resumen';

  const contenedorPestanas = qs('#pestanas-panel');
  const contenedorContenido = qs('#contenido-panel');
  const nombrePanel = qs('#nombre-panel');
  const fechaPanel = qs('#fecha-panel');

  if (nombrePanel) nombrePanel.textContent = `Hola, ${usuario.nombre.split(' ')[0]}. Ellos están en buenas manos.`;
  const chipPanel = qs('#chip-panel');
  if (chipPanel) chipPanel.textContent = usuario.nombre;
  const mascotasFamilia = obtenerMascotasDeFamilia(usuario.id);
  const nombresMascotas = mascotasFamilia.map((mascota) => mascota.nombre).join(' y ');
  if (fechaPanel) {
    fechaPanel.textContent = `Aquí tienes el día a día de ${nombresMascotas || 'tus mascotas'}. ${formatearFechaLarga(hoyISO())}.`;
  }

  function renderizarPestanas() {
    if (!contenedorPestanas) return;
    contenedorPestanas.innerHTML = PESTANAS.map(
      (pestana) => `
        <button
          class="pestanas__enlace ${pestanaActiva === pestana.id ? 'activo' : ''}"
          type="button"
          data-tab="${pestana.id}"
          role="tab"
          aria-selected="${pestanaActiva === pestana.id}"
        >
          ${pestana.texto}
        </button>
      `,
    ).join('');

    contenedorPestanas.querySelectorAll('[data-tab]').forEach((boton) => {
      boton.addEventListener('click', () => {
        pestanaActiva = boton.dataset.tab;
        window.history.replaceState({}, '', `#${pestanaActiva}`);
        renderizarPestanas();
        renderizarContenido();
      });
    });
  }

  function renderizarTablaReservas(reservas, { mostrarNota = true } = {}) {
    if (reservas.length === 0) {
      return `
        <div class="estado-vacio">
          <i class="bi bi-calendar2-heart" aria-hidden="true"></i>
          <p>Todavía no tienes reservas.</p>
          <a class="boton boton--primario boton--sm" href="${RUTAS.profesionales}">Encontrar cuidado</a>
        </div>
      `;
    }

    const filas = reservas
      .map((reserva) => {
        const mascota = obtenerMascotaPorId(reserva.mascotaId);
        const profesional = obtenerProfesionalPorId(reserva.profesionalId);
        const estado = etiquetaEstado(reserva.estado);

        return `
          <tr>
            <td>
              <strong>${escaparHtml(mascota?.nombre ?? 'Mascota')}</strong>
              <span class="texto-suave"> · ${escaparHtml(profesional?.especialidad ?? 'Servicio')}</span>
            </td>
            <td>${escaparHtml(profesional?.nombre ?? 'Por asignar')}</td>
            <td>${escaparHtml(formatearFecha(reserva.fecha))} · ${escaparHtml(reserva.hora)}</td>
            <td>
              <span class="d-block">${escaparHtml(formatearMoneda(reserva.precio))}</span>
              <span class="etiqueta ${estado.clase}">${estado.texto}</span>
            </td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="tabla-responsiva">
        <table class="tabla-datos">
          <thead>
            <tr>
              <th>Mascota / servicio</th>
              <th>Profesional</th>
              <th>Fecha</th>
              <th>Total / estado</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
      ${mostrarNota ? '<p class="tabla-datos__nota">Puedes consultar los detalles o cambiar una reserva desde “Mis reservas”.</p>' : ''}
    `;
  }

  function renderizarListaMascotas(mascotas) {
    if (mascotas.length === 0) {
      return '<p class="texto-suave mb-0">Aún no has registrado mascotas.</p>';
    }

    return `
      <div class="lista-mascotas">
        ${mascotas
          .map(
            (mascota) => `
              <div class="mascota-item">
                <img class="mascota-item__imagen" src="${escaparHtml(mascota.imagen)}" alt="${escaparHtml(mascota.nombre)}">
                <div>
                  <span class="mascota-item__nombre">${escaparHtml(mascota.nombre)}</span>
                  <span class="mascota-item__detalle">${escaparHtml(mascota.raza)} · ${escaparHtml(mascota.edad)} · ${escaparHtml(mascota.peso)}</span>
                  <span class="mascota-item__detalle">${escaparHtml(mascota.detalle)}</span>
                </div>
                <i class="bi bi-chevron-right mascota-item__flecha" aria-hidden="true"></i>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  }

  function renderizarListaMensajes(mensajes) {
    if (mensajes.length === 0) {
      return '<p class="texto-suave mb-0">No tienes mensajes por ahora.</p>';
    }

    return mensajes
      .map(
        (mensaje) => `
          <div class="mensaje-item ${mensaje.leido ? '' : 'mensaje-item--nuevo'}">
            <span class="avatar avatar--sm">${escaparHtml(mensaje.remitenteIniciales)}</span>
            <div class="mensaje-item__contenido">
              <div class="mensaje-item__cabecera">
                <p class="mensaje-item__nombre">${escaparHtml(mensaje.remitenteNombre)}</p>
                <span class="mensaje-item__hora">${escaparHtml(mensaje.hora)}</span>
              </div>
              <p class="mensaje-item__texto">${escaparHtml(mensaje.texto)}</p>
              ${mensaje.leido ? '' : `<button class="enlace-pequeno mt-1" type="button" data-mensaje-leido="${escaparHtml(mensaje.id)}">Marcar como leído</button>`}
            </div>
            ${mensaje.leido ? '' : '<span class="mensaje-item__punto" aria-label="Mensaje nuevo"></span>'}
          </div>
        `,
      )
      .join('');
  }

  function renderizarListaFavoritos(favoritos) {
    const profesionales = favoritos
      .map((favorito) => obtenerProfesionalPorId(favorito.profesionalId))
      .filter(Boolean);

    if (profesionales.length === 0) {
      return '<p class="texto-suave mb-0">Aún no tienes favoritos. Guarda los perfiles que más te gusten.</p>';
    }

    return `
      <div class="row g-3">
        ${profesionales
          .map(
            (profesional) => `
              <div class="col-md-6">
                <div class="favorito-item">
                  <div>
                    <a class="favorito-item__nombre" href="${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}">${escaparHtml(profesional.nombre)}</a>
                    <span class="favorito-item__detalle">${escaparHtml(profesional.especialidad)} · ${escaparHtml(formatearMoneda(profesional.precio))}</span>
                  </div>
                  <i class="bi bi-heart-fill texto-suave" aria-hidden="true"></i>
                </div>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  }

  function renderizarResumen() {
    const reservas = obtenerReservasDeFamilia(usuario.id);
    const mascotas = obtenerMascotasDeFamilia(usuario.id);
    const mensajes = obtenerMensajesDeUsuario(usuario.id);
    const favoritos = obtenerFavoritosDeUsuario(usuario.id);
    const proximas = reservas.filter(
      (reserva) => reserva.fecha >= hoyISO() && reserva.estado !== 'cancelada',
    );

    return `
      <div class="rejilla-indicadores mb-4">
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Próximas reservas</span>
          <strong class="tarjeta-indicador__valor">${proximas.length}</strong>
          <p class="tarjeta-indicador__detalle">${proximas[0] ? `La siguiente: ${formatearFecha(proximas[0].fecha)} a las ${proximas[0].hora}` : 'Sin reservas próximas'}</p>
        </article>
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Mis mascotas</span>
          <strong class="tarjeta-indicador__valor">${mascotas.length}</strong>
          <p class="tarjeta-indicador__detalle">${mascotas.map((mascota) => mascota.nombre).join(' y ') || 'Sin mascotas'}</p>
        </article>
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Mensajes nuevos</span>
          <strong class="tarjeta-indicador__valor">${contarMensajesNuevos(usuario.id)}</strong>
          <p class="tarjeta-indicador__detalle">${mensajes.length} mensajes en total</p>
        </article>
      </div>

      <div class="rejilla-resumen">
        <div class="columna-resumen">
          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Sus próximos cuidados</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="reservas">Ver todas</button>
              </div>
              ${renderizarTablaReservas(proximas.slice(0, 3))}
            </div>
          </article>

          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Mensajes recientes</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="mensajes">Ver todos</button>
              </div>
              ${renderizarListaMensajes(mensajes.slice(0, 2))}
            </div>
          </article>
        </div>

        <div class="columna-resumen">
          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Mis mascotas</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="mascotas">Ver todas</button>
              </div>
              ${renderizarListaMascotas(mascotas)}
            </div>
          </article>

          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Mis favoritos</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="favoritos">Ver todos</button>
              </div>
              ${renderizarListaFavoritos(favoritos)}
            </div>
          </article>
        </div>
      </div>
    `;
  }

  function renderizarMascotas() {
    const mascotas = obtenerMascotasDeFamilia(usuario.id);
    return `
      <div class="rejilla-mascotas">
        ${mascotas
          .map(
            (mascota) => `
              <article class="tarjeta tarjeta-mascota">
                <img class="tarjeta-mascota__imagen" src="${escaparHtml(mascota.imagen)}" alt="${escaparHtml(mascota.nombre)}">
                <div>
                  <h2 class="tarjeta-mascota__nombre">${escaparHtml(mascota.nombre)}</h2>
                  <p class="tarjeta-mascota__detalle">${escaparHtml(mascota.raza)} · ${escaparHtml(mascota.edad)} · ${escaparHtml(mascota.peso)}</p>
                  <p class="tarjeta-mascota__detalle">${escaparHtml(mascota.detalle)}</p>
                </div>
              </article>
            `,
          )
          .join('')}
      </div>
    `;
  }

  function renderizarMensajes() {
    return `
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <div class="tarjeta__cabecera">
            <h2 class="tarjeta__titulo">Mensajes</h2>
            <span class="etiqueta etiqueta--azul">${contarMensajesNuevos(usuario.id)} nuevos</span>
          </div>
          ${renderizarListaMensajes(obtenerMensajesDeUsuario(usuario.id))}
        </div>
      </article>
    `;
  }

  function renderizarFavoritos() {
    const favoritos = obtenerFavoritosDeUsuario(usuario.id);
    const profesionales = favoritos
      .map((favorito) => obtenerProfesionalPorId(favorito.profesionalId))
      .filter(Boolean);

    return profesionales.length > 0
      ? `<div class="row g-3">${profesionales
          .map(
            (profesional) =>
              `<div class="col-md-6">${renderizarTarjetaProfesional(profesional, { usuarioId: usuario.id })}</div>`,
          )
          .join('')}</div>`
      : `<div class="estado-vacio">
          <i class="bi bi-heart" aria-hidden="true"></i>
          <p>Aún no tienes favoritos.</p>
          <a class="boton boton--primario boton--sm" href="${RUTAS.profesionales}">Explorar profesionales</a>
        </div>`;
  }

  function renderizarCuenta() {
    return `
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <h2 class="tarjeta__titulo mb-3">Mi cuenta</h2>
          <form class="formulario-cuenta" id="formulario-cuenta" novalidate>
            <div class="grupo-campos">
              <div class="campo">
                <label class="campo__etiqueta" for="cuenta-nombre">Nombre y apellidos</label>
                <input class="campo__control" id="cuenta-nombre" name="nombre" type="text" value="${escaparHtml(usuario.nombre)}" required>
                <p class="campo__error" data-error></p>
              </div>
              <div class="campo">
                <label class="campo__etiqueta" for="cuenta-correo">Correo electrónico</label>
                <input class="campo__control" id="cuenta-correo" type="email" value="${escaparHtml(usuario.correo)}" readonly>
              </div>
              <div class="campo">
                <label class="campo__etiqueta" for="cuenta-telefono">Teléfono</label>
                <input class="campo__control" id="cuenta-telefono" name="telefono" type="tel" value="${escaparHtml(usuario.telefono ?? '')}">
              </div>
              <div class="campo">
                <label class="campo__etiqueta" for="cuenta-ciudad">Ciudad</label>
                <input class="campo__control" id="cuenta-ciudad" name="ciudad" type="text" value="${escaparHtml(usuario.ciudad ?? '')}">
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button class="boton boton--primario" type="submit">Guardar cambios</button>
              <a class="boton boton--contorno" href="${RUTAS.profesionales}">Reservar un cuidado</a>
            </div>
          </form>
        </div>
      </article>
    `;
  }

  function renderizarContenido() {
    if (!contenedorContenido) return;

    switch (pestanaActiva) {
      case 'reservas':
        contenedorContenido.innerHTML = `
          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Mis reservas</h2>
                <a class="boton boton--primario boton--sm" href="${RUTAS.profesionales}">Nueva reserva</a>
              </div>
              ${renderizarTablaReservas(obtenerReservasDeFamilia(usuario.id), { mostrarNota: false })}
            </div>
          </article>
        `;
        break;
      case 'mascotas':
        contenedorContenido.innerHTML = renderizarMascotas();
        break;
      case 'mensajes':
        contenedorContenido.innerHTML = renderizarMensajes();
        break;
      case 'favoritos':
        contenedorContenido.innerHTML = renderizarFavoritos();
        break;
      case 'cuenta':
        contenedorContenido.innerHTML = renderizarCuenta();
        break;
      default:
        contenedorContenido.innerHTML = renderizarResumen();
        break;
    }

    conectarEventosContenido();
  }

  function conectarEventosContenido() {
    qsa('[data-tab-directo]', contenedorContenido).forEach((boton) => {
      boton.addEventListener('click', () => {
        pestanaActiva = boton.dataset.tabDirecto;
        window.history.replaceState({}, '', `#${pestanaActiva}`);
        renderizarPestanas();
        renderizarContenido();
      });
    });

    qsa('[data-mensaje-leido]', contenedorContenido).forEach((boton) => {
      boton.addEventListener('click', () => {
        marcarMensajeLeido(boton.dataset.mensajeLeido);
        mostrarNotificacion('Mensaje marcado como leído.', 'exito');
        renderizarContenido();
      });
    });

    const formularioCuenta = qs('#formulario-cuenta', contenedorContenido);
    formularioCuenta?.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const nombre = qs('#cuenta-nombre', formularioCuenta);
      const telefono = qs('#cuenta-telefono', formularioCuenta);
      const ciudad = qs('#cuenta-ciudad', formularioCuenta);

      if (!nombre.value.trim()) {
        nombre.closest('.campo')?.classList.add('campo--error');
        const error = nombre.closest('.campo')?.querySelector('[data-error]');
        if (error) error.textContent = 'El nombre es obligatorio.';
        return;
      }

      actualizarUsuario(usuario.id, {
        nombre: nombre.value.trim(),
        telefono: telefono.value.trim(),
        ciudad: ciudad.value.trim(),
      });
      mostrarNotificacion('Datos actualizados correctamente.', 'exito');
      window.setTimeout(() => window.location.reload(), 600);
    });
  }

  renderizarPestanas();
  renderizarContenido();
  inicializarFavoritos();

  qsa('[data-ir-pestana]').forEach((boton) => {
    boton.addEventListener('click', () => {
      pestanaActiva = boton.dataset.irPestana;
      window.history.replaceState({}, '', `#${pestanaActiva}`);
      renderizarPestanas();
      renderizarContenido();
      contenedorPestanas?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}
