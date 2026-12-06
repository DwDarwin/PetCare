import { RUTAS } from '../config.js';
import { obtenerMascotaPorId } from '../datos/repositorios/mascotas.repositorio.js';
import {
  actualizarProfesional,
  obtenerProfesionalPorUsuario,
} from '../datos/repositorios/profesionales.repositorio.js';
import { actualizarEstadoReserva, obtenerReservasDeProfesional } from '../datos/repositorios/reservas.repositorio.js';
import { obtenerUsuarioPorId } from '../datos/repositorios/usuarios.repositorio.js';
import {
  calcularComision,
  calcularIngresosMes,
  calcularIngresosSemana,
  calcularNeto,
  calcularReservasSemana,
} from '../dominio/servicios/ingresos.js';
import { etiquetaEstado } from '../dominio/servicios/reservas.js';
import { actualizarUsuario, requiereRol } from '../nucleo/sesion.js';
import { escaparHtml, qs, qsa } from '../utilidades/dom.js';
import { formatearFechaLarga, formatearFecha, hoyISO } from '../utilidades/fechas.js';
import { formatearMoneda } from '../utilidades/formato.js';
import { mostrarNotificacion } from '../componentes/ui/notificacion.js';

const PESTANAS = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'agenda', texto: 'Agenda' },
  { id: 'solicitudes', texto: 'Solicitudes' },
  { id: 'servicios', texto: 'Mis servicios' },
  { id: 'ingresos', texto: 'Ingresos' },
  { id: 'perfil', texto: 'Perfil profesional' },
];

const usuario = requiereRol('profesional');

if (usuario) {
  const profesional = obtenerProfesionalPorUsuario(usuario.id);
  let pestanaActiva = window.location.hash.replace('#', '') || 'resumen';
  if (!PESTANAS.some((pestana) => pestana.id === pestanaActiva)) pestanaActiva = 'resumen';

  const contenedorPestanas = qs('#pestanas-panel');
  const contenedorContenido = qs('#contenido-panel');
  const nombrePanel = qs('#nombre-panel');
  const especialidadPanel = qs('#especialidad-panel');

  if (nombrePanel) nombrePanel.textContent = `Hola, ${usuario.nombre.split(' ')[0]}. Tu vocación mueve colas.`;
  const chipPanel = qs('#chip-panel');
  if (chipPanel) chipPanel.textContent = usuario.nombre;
  const enlacePerfil = qs('#enlace-perfil-publico');
  if (enlacePerfil && profesional) {
    enlacePerfil.href = `${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}`;
  }
  if (especialidadPanel) {
    especialidadPanel.textContent = profesional
      ? `Gestiona tu actividad de ${profesional.especialidad.toLowerCase()} en ${profesional.zona}, ${profesional.ciudad}.`
      : 'Completa tu perfil profesional para empezar a recibir solicitudes.';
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

  function renderizarTabla(reservas, { mostrarNota = true } = {}) {
    if (reservas.length === 0) {
      return `
        <div class="estado-vacio">
          <i class="bi bi-calendar2-week" aria-hidden="true"></i>
          <p>No hay reservas para mostrar.</p>
        </div>
      `;
    }

    const filas = reservas
      .map((reserva) => {
        const mascota = obtenerMascotaPorId(reserva.mascotaId);
        const familia = obtenerUsuarioPorId(reserva.familiaId);
        const estado = etiquetaEstado(reserva.estado);

        return `
          <tr>
            <td>
              <strong>${escaparHtml(reserva.hora)} · ${escaparHtml(mascota?.nombre ?? 'Mascota')}</strong>
            </td>
            <td>${escaparHtml(familia?.nombre ?? 'Familia')}</td>
            <td>${escaparHtml(profesional?.especialidad ?? 'Servicio')}</td>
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
              <th>Hora / mascota</th>
              <th>Familia</th>
              <th>Servicio</th>
              <th>Total / estado</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
      ${mostrarNota ? `<p class="tabla-datos__nota">${escaparHtml(formatearFechaLarga(hoyISO()))}</p>` : ''}
    `;
  }

  function renderizarResumen() {
    if (!profesional) {
      return `<div class="estado-vacio">
        <i class="bi bi-person-badge" aria-hidden="true"></i>
        <p>Tu perfil profesional aún no está creado.</p>
      </div>`;
    }

    const reservas = obtenerReservasDeProfesional(profesional.id);
    const hoy = reservas.filter((reserva) => reserva.fecha === hoyISO());
    const semana = calcularReservasSemana(reservas, profesional.id);
    const ingresos = calcularIngresosSemana(reservas, profesional.id);
    const comision = calcularComision(ingresos);
    const neto = calcularNeto(ingresos);
    const ingresoMes = calcularIngresosMes(reservas, profesional.id);

    return `
      <div class="rejilla-indicadores mb-4">
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Reservas esta semana</span>
          <strong class="tarjeta-indicador__valor">${semana}</strong>
          <p class="tarjeta-indicador__detalle">${hoy.length} ${hoy.length === 1 ? 'servicio programado' : 'servicios programados'} para hoy</p>
        </article>
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Ingresos de la semana</span>
          <strong class="tarjeta-indicador__valor">${escaparHtml(formatearMoneda(ingresos))}</strong>
          <p class="tarjeta-indicador__detalle">${escaparHtml(formatearMoneda(neto))} netos · Comisión: ${escaparHtml(formatearMoneda(comision))}</p>
        </article>
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Tu valoración</span>
          <strong class="tarjeta-indicador__valor">${profesional.valoracion.toFixed(1).replace('.', ',')} / 5</strong>
          <p class="tarjeta-indicador__detalle">${profesional.opiniones} opiniones de familias</p>
        </article>
      </div>

      <div class="rejilla-resumen">
        <div class="columna-resumen">
          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Tu agenda de hoy</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="agenda">Ver calendario</button>
              </div>
              ${renderizarTabla(hoy)}
            </div>
          </article>

          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Solicitudes por atender</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="solicitudes">Ver todas</button>
              </div>
              ${renderizarSolicitudesResumen(reservas)}
            </div>
          </article>
        </div>

        <div class="columna-resumen">
          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Mis servicios</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="servicios">Gestionar</button>
              </div>
              ${renderizarServiciosLista()}
            </div>
          </article>

          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <div class="tarjeta__cabecera">
                <h2 class="tarjeta__titulo">Disponibilidad</h2>
                <button class="enlace-pequeno" type="button" data-tab-directo="perfil">Editar</button>
              </div>
              <div class="disponibilidad">
                <div class="disponibilidad__fila">
                  <span>Horario</span>
                  <strong>${escaparHtml(profesional.disponibilidad)}</strong>
                </div>
                <div class="disponibilidad__fila">
                  <span>Estado</span>
                  <span class="etiqueta etiqueta--verde">Aceptas nuevas reservas</span>
                </div>
              </div>
            </div>
          </article>

          <article class="tarjeta">
            <div class="tarjeta__cuerpo">
              <h2 class="tarjeta__titulo mb-3">Resumen de ingresos</h2>
              <div class="resumen-ingresos">
                <div class="resumen-ingresos__fila">
                  <span>Este mes</span>
                  <strong>${escaparHtml(formatearMoneda(ingresoMes))}</strong>
                </div>
                <div class="resumen-ingresos__fila">
                  <span>Próxima transferencia</span>
                  <span>${escaparHtml(formatearMoneda(neto))}</span>
                </div>
                <p class="campo__ayuda mb-0">Documento de seguro: renovar antes del día 15.</p>
              </div>
            </div>
          </article>
        </div>
      </div>

      <div class="banner-ayuda mt-4">
        <div>
          <h2 class="banner-ayuda__titulo">Siempre hay alguien al otro lado.</h2>
          <p class="banner-ayuda__texto">Centro de ayuda · Servicio al cliente: hola@petcare.com · L–V, 9:00–18:00</p>
        </div>
        <a class="boton boton--claro" href="mailto:hola@petcare.com">Contactar con soporte</a>
      </div>
    `;
  }

  function renderizarSolicitudesResumen(reservas) {
    const pendientes = reservas.filter((reserva) => reserva.estado === 'pendiente');

    if (pendientes.length === 0) {
      return '<p class="texto-suave mb-0">No tienes solicitudes pendientes. ¡Buen trabajo!</p>';
    }

    return pendientes
      .slice(0, 2)
      .map((reserva) => {
        const mascota = obtenerMascotaPorId(reserva.mascotaId);
        const familia = obtenerUsuarioPorId(reserva.familiaId);
        return `
          <div class="solicitud-item">
            <div class="solicitud-item__info">
              <span class="solicitud-item__icono"><i class="bi bi-bell" aria-hidden="true"></i></span>
              <div>
                <p class="solicitud-item__titulo">${escaparHtml(mascota?.nombre ?? 'Mascota')} quiere salir contigo.</p>
                <p class="solicitud-item__detalle">${escaparHtml(familia?.nombre ?? 'Familia')} · ${escaparHtml(formatearFecha(reserva.fecha))} · ${escaparHtml(reserva.hora)} · ${escaparHtml(formatearMoneda(reserva.precio))}</p>
              </div>
            </div>
            <div class="solicitud-item__acciones">
              <button class="boton boton--primario boton--sm" type="button" data-aceptar="${escaparHtml(reserva.id)}">Aceptar solicitud</button>
              <button class="boton boton--contorno boton--sm" type="button" data-rechazar="${escaparHtml(reserva.id)}">Rechazar</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderizarServiciosLista() {
    if (!profesional || profesional.servicios.length === 0) {
      return '<p class="texto-suave mb-0">Aún no has publicado servicios.</p>';
    }

    return `
      <div class="lista-servicios">
        ${profesional.servicios
          .map(
            (servicio) => `
              <div class="servicio-item">
                <p class="servicio-item__nombre">${escaparHtml(servicio.nombre)}</p>
                <p class="servicio-item__detalle">${escaparHtml(formatearMoneda(servicio.precio))} · ${escaparHtml(servicio.duracion)}</p>
                <span class="etiqueta etiqueta--amarilla">Publicado</span>
              </div>
            `,
          )
          .join('')}
      </div>
    `;
  }

  function renderizarAgenda() {
    if (!profesional) return '<div class="estado-vacio"><p>Completa tu perfil para ver tu agenda.</p></div>';
    const reservas = obtenerReservasDeProfesional(profesional.id);
    return `
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <div class="tarjeta__cabecera">
            <h2 class="tarjeta__titulo">Agenda completa</h2>
            <span class="etiqueta etiqueta--azul">${reservas.length} reservas</span>
          </div>
          ${renderizarTabla(reservas, { mostrarNota: false })}
        </div>
      </article>
    `;
  }

  function renderizarSolicitudes() {
    if (!profesional) return '<div class="estado-vacio"><p>Completa tu perfil para recibir solicitudes.</p></div>';
    const reservas = obtenerReservasDeProfesional(profesional.id);
    const pendientes = reservas.filter((reserva) => reserva.estado === 'pendiente');

    return `
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <div class="tarjeta__cabecera">
            <h2 class="tarjeta__titulo">Solicitudes por atender</h2>
            <span class="etiqueta etiqueta--amarilla">${pendientes.length} pendientes</span>
          </div>
          ${pendientes.length === 0
            ? '<p class="texto-suave mb-0">No tienes solicitudes pendientes.</p>'
            : pendientes
                .map((reserva) => {
                  const mascota = obtenerMascotaPorId(reserva.mascotaId);
                  const familia = obtenerUsuarioPorId(reserva.familiaId);
                  return `
                    <div class="solicitud-item">
                      <div class="solicitud-item__info">
                        <span class="solicitud-item__icono"><i class="bi bi-calendar2-check" aria-hidden="true"></i></span>
                        <div>
                          <p class="solicitud-item__titulo">${escaparHtml(mascota?.nombre ?? 'Mascota')} · ${escaparHtml(formatearFecha(reserva.fecha))} a las ${escaparHtml(reserva.hora)}</p>
                          <p class="solicitud-item__detalle">${escaparHtml(familia?.nombre ?? 'Familia')} · ${escaparHtml(formatearMoneda(reserva.precio))} · ${escaparHtml(reserva.notas ?? '')}</p>
                        </div>
                      </div>
                      <div class="solicitud-item__acciones">
                        <button class="boton boton--primario boton--sm" type="button" data-aceptar="${escaparHtml(reserva.id)}">Aceptar solicitud</button>
                        <button class="boton boton--contorno boton--sm" type="button" data-rechazar="${escaparHtml(reserva.id)}">Rechazar</button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
        </div>
      </article>
    `;
  }

  function renderizarServicios() {
    return `
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <div class="tarjeta__cabecera">
            <h2 class="tarjeta__titulo">Mis servicios</h2>
            <button class="boton boton--primario boton--sm" type="button" data-anadir-servicio>Añadir servicio</button>
          </div>
          ${renderizarServiciosLista()}
        </div>
      </article>
    `;
  }

  function renderizarIngresos() {
    if (!profesional) return '<div class="estado-vacio"><p>Completa tu perfil para ver tus ingresos.</p></div>';
    const reservas = obtenerReservasDeProfesional(profesional.id);
    const semana = calcularIngresosSemana(reservas, profesional.id);
    const mes = calcularIngresosMes(reservas, profesional.id);
    const comision = calcularComision(mes);

    return `
      <div class="rejilla-indicadores mb-4">
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Ingresos de la semana</span>
          <strong class="tarjeta-indicador__valor">${escaparHtml(formatearMoneda(semana))}</strong>
        </article>
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Ingresos del mes</span>
          <strong class="tarjeta-indicador__valor">${escaparHtml(formatearMoneda(mes))}</strong>
        </article>
        <article class="tarjeta tarjeta-indicador">
          <span class="tarjeta-indicador__etiqueta">Comisión Petcare</span>
          <strong class="tarjeta-indicador__valor">${escaparHtml(formatearMoneda(comision))}</strong>
        </article>
      </div>
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <h2 class="tarjeta__titulo mb-3">Movimientos del mes</h2>
          ${renderizarTabla(reservas.filter((reserva) => reserva.estado !== 'cancelada'), { mostrarNota: false })}
        </div>
      </article>
    `;
  }

  function renderizarPerfil() {
    if (!profesional) {
      return '<div class="estado-vacio"><p>No encontramos tu perfil profesional.</p></div>';
    }

    return `
      <article class="tarjeta">
        <div class="tarjeta__cuerpo">
          <h2 class="tarjeta__titulo mb-3">Perfil profesional</h2>
          <form class="formulario-perfil" id="formulario-perfil" novalidate>
            <div class="grupo-campos">
              <div class="campo">
                <label class="campo__etiqueta" for="perfil-nombre">Nombre público</label>
                <input class="campo__control" id="perfil-nombre" name="nombre" type="text" value="${escaparHtml(profesional.nombre)}">
              </div>
              <div class="campo">
                <label class="campo__etiqueta" for="perfil-especialidad">Especialidad</label>
                <input class="campo__control" id="perfil-especialidad" name="especialidad" type="text" value="${escaparHtml(profesional.especialidad)}">
              </div>
              <div class="campo">
                <label class="campo__etiqueta" for="perfil-precio">Precio base</label>
                <input class="campo__control" id="perfil-precio" name="precio" type="number" min="1000" step="1000" value="${profesional.precio}">
              </div>
              <div class="campo">
                <label class="campo__etiqueta" for="perfil-disponibilidad">Disponibilidad</label>
                <input class="campo__control" id="perfil-disponibilidad" name="disponibilidad" type="text" value="${escaparHtml(profesional.disponibilidad)}">
              </div>
              <div class="campo campo--completo">
                <label class="campo__etiqueta" for="perfil-descripcion">Descripción</label>
                <textarea class="campo__control" id="perfil-descripcion" name="descripcion" rows="4">${escaparHtml(profesional.descripcion)}</textarea>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <button class="boton boton--primario" type="submit">Guardar perfil</button>
              <a class="boton boton--contorno" href="${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}">Ver mi perfil público</a>
            </div>
          </form>
        </div>
      </article>
    `;
  }

  function renderizarContenido() {
    if (!contenedorContenido) return;

    switch (pestanaActiva) {
      case 'agenda':
        contenedorContenido.innerHTML = renderizarAgenda();
        break;
      case 'solicitudes':
        contenedorContenido.innerHTML = renderizarSolicitudes();
        break;
      case 'servicios':
        contenedorContenido.innerHTML = renderizarServicios();
        break;
      case 'ingresos':
        contenedorContenido.innerHTML = renderizarIngresos();
        break;
      case 'perfil':
        contenedorContenido.innerHTML = renderizarPerfil();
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

    qsa('[data-aceptar]', contenedorContenido).forEach((boton) => {
      boton.addEventListener('click', () => {
        actualizarEstadoReserva(boton.dataset.aceptar, 'confirmada');
        mostrarNotificacion('Solicitud aceptada. La familia recibirá una confirmación.', 'exito');
        renderizarContenido();
      });
    });

    qsa('[data-rechazar]', contenedorContenido).forEach((boton) => {
      boton.addEventListener('click', () => {
        actualizarEstadoReserva(boton.dataset.rechazar, 'cancelada');
        mostrarNotificacion('Solicitud rechazada.', 'info');
        renderizarContenido();
      });
    });

    qs('[data-anadir-servicio]', contenedorContenido)?.addEventListener('click', () => {
      mostrarNotificacion('Función de demostración: aquí podrías crear un nuevo servicio.', 'info');
    });

    const formulario = qs('#formulario-perfil', contenedorContenido);
    formulario?.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const nombre = qs('#perfil-nombre', formulario).value.trim();
      const especialidad = qs('#perfil-especialidad', formulario).value.trim();
      const precio = Number(qs('#perfil-precio', formulario).value);
      const disponibilidad = qs('#perfil-disponibilidad', formulario).value.trim();
      const descripcion = qs('#perfil-descripcion', formulario).value.trim();

      if (!nombre || !especialidad || !Number.isFinite(precio) || precio <= 0) {
        mostrarNotificacion('Revisa el nombre, la especialidad y el precio.', 'error');
        return;
      }

      actualizarProfesional(profesional.id, {
        nombre,
        especialidad,
        precio,
        disponibilidad,
        descripcion,
      });
      actualizarUsuario(usuario.id, { nombre });
      mostrarNotificacion('Perfil actualizado correctamente.', 'exito');
      window.setTimeout(() => window.location.reload(), 650);
    });
  }

  renderizarPestanas();
  renderizarContenido();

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
