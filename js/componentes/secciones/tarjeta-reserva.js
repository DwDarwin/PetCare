import { CLAVES, RUTAS } from '../../config.js';
import { obtenerMascotasDeFamilia } from '../../datos/repositorios/mascotas.repositorio.js';
import { crearReserva, obtenerReservasDeProfesional } from '../../datos/repositorios/reservas.repositorio.js';
import { usuarioActual } from '../../nucleo/sesion.js';
import { guardar } from '../../nucleo/almacenamiento.js';
import { escaparHtml, qs, qsa } from '../../utilidades/dom.js';
import {
  formatearFechaLarga,
  generarProximosDias,
  hoyISO,
  sumarDias,
} from '../../utilidades/fechas.js';
import { formatearMoneda } from '../../utilidades/formato.js';
import { mostrarNotificacion } from '../ui/notificacion.js';

const HORARIOS = ['09:00', '10:00', '11:00', '15:00', '16:00', '17:00'];

function estaOcupado(reservas, fecha, hora) {
  return reservas.some(
    (reserva) =>
      reserva.fecha === fecha &&
      reserva.hora === hora &&
      reserva.estado !== 'cancelada',
  );
}

function esPasado(fecha, hora) {
  if (fecha !== hoyISO()) return false;
  const ahora = new Date();
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos <= ahora.getHours() * 60 + ahora.getMinutes();
}

export function renderizarTarjetaReserva(contenedor, profesional, { intencion = null } = {}) {
  if (!contenedor) return;

  const usuario = usuarioActual();
  const mascotas = usuario?.rol === 'familia' ? obtenerMascotasDeFamilia(usuario.id) : [];
  const reservas = obtenerReservasDeProfesional(profesional.id);

  const estado = {
    desplazamiento: 0,
    fecha: intencion?.fecha ?? null,
    hora: intencion?.hora ?? null,
    mascotaId: mascotas[0]?.id ?? '',
  };

  function pintar() {
    const dias = generarProximosDias(4, sumarDias(new Date(), estado.desplazamiento * 7));

    if (!estado.fecha || !dias.some((dia) => dia.iso === estado.fecha)) {
      estado.fecha = dias[0].iso;
      estado.hora = null;
    }

    const opcionesMascotas = mascotas
      .map(
        (mascota) =>
          `<option value="${escaparHtml(mascota.id)}" ${estado.mascotaId === mascota.id ? 'selected' : ''}>${escaparHtml(mascota.nombre)}</option>`,
      )
      .join('');

    contenedor.innerHTML = `
      <div class="tarjeta tarjeta-reserva">
        <h2 class="tarjeta-reserva__titulo">Solicita este ${escaparHtml(profesional.unidadPrecio)}</h2>
        <p class="tarjeta-reserva__precio">
          <span class="precio">${escaparHtml(formatearMoneda(profesional.precio))}</span>
          <span class="tarjeta-reserva__unidad">/ ${escaparHtml(profesional.unidadPrecio)}</span>
        </p>
        <p class="tarjeta-reserva__duracion">60 minutos de cuidado individual</p>

        <div class="tarjeta-reserva__seccion">
          <div class="calendario-cabecera">
            <p class="calendario-cabecera__mes">${escaparHtml(dias[0].mes)}</p>
            <div class="d-flex gap-1">
              <button class="calendario-cabecera__flecha" type="button" data-semana="-1" aria-label="Semana anterior">
                <i class="bi bi-chevron-left" aria-hidden="true"></i>
              </button>
              <button class="calendario-cabecera__flecha" type="button" data-semana="1" aria-label="Semana siguiente">
                <i class="bi bi-chevron-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div class="calendario-semana" role="group" aria-label="Días disponibles">
            ${dias
              .map(
                (dia) => `
                  <button
                    class="dia-calendario ${estado.fecha === dia.iso ? 'activo' : ''}"
                    type="button"
                    data-dia="${dia.iso}"
                    aria-pressed="${estado.fecha === dia.iso}"
                  >
                    <span>${escaparHtml(dia.diaSemana)}</span>
                    <strong>${escaparHtml(dia.diaNumero)}</strong>
                  </button>
                `,
              )
              .join('')}
          </div>
        </div>

        <div class="tarjeta-reserva__seccion">
          <p class="tarjeta-reserva__subtitulo">${escaparHtml(formatearFechaLarga(estado.fecha))}</p>
          <div class="franjas-horarias" role="group" aria-label="Horarios disponibles">
            ${HORARIOS.map((hora) => {
              const ocupado = estaOcupado(reservas, estado.fecha, hora) || esPasado(estado.fecha, hora);
              return `
                <button
                  class="franja ${estado.hora === hora ? 'activa' : ''}"
                  type="button"
                  data-hora="${hora}"
                  ${ocupado ? 'disabled' : ''}
                  aria-pressed="${estado.hora === hora}"
                >
                  ${hora}
                </button>
              `;
            }).join('')}
          </div>
          <p class="campo__ayuda mt-2 mb-0">Las horas tachadas ya no están disponibles.</p>
        </div>

        <div class="tarjeta-reserva__seccion">
          <p class="tarjeta-reserva__subtitulo">¿Para quién es el cuidado?</p>
          ${
            mascotas.length > 0
              ? `<select class="campo__control" data-mascota aria-label="Mascota">
                  ${opcionesMascotas}
                </select>`
              : `<div class="alerta alerta--info">
                  <i class="bi bi-info-circle" aria-hidden="true"></i>
                  <p>Inicia sesión como familia para elegir a tu mascota.</p>
                </div>`
          }
        </div>

        <div class="resumen-reserva">
          <div class="resumen-reserva__fila">
            <span>Tu próximo cuidado</span>
            <strong>${escaparHtml(formatearFechaLarga(estado.fecha))}${estado.hora ? ` · ${escaparHtml(estado.hora)}` : ''}</strong>
          </div>
          <div class="resumen-reserva__fila">
            <span>Mascota</span>
            <strong>${escaparHtml(mascotas.find((mascota) => mascota.id === estado.mascotaId)?.nombre ?? 'Sin seleccionar')}</strong>
          </div>
          <div class="resumen-reserva__fila resumen-reserva__fila--total">
            <span>Total</span>
            <span>${escaparHtml(formatearMoneda(profesional.precio))}</span>
          </div>
        </div>

        <button class="boton boton--primario boton--bloque mt-3" type="button" data-solicitar ${estado.hora ? '' : 'disabled'}>
          Solicitar servicio <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </button>
        <p class="tarjeta-reserva__nota">El profesional confirmará tu solicitud antes del servicio.</p>
        <a class="tarjeta-reserva__ayuda" href="mailto:hola@petcare.com">
          <i class="bi bi-chat-dots me-1" aria-hidden="true"></i> ¿Tienes dudas? Habla con Petcare
        </a>
      </div>
    `;

    qsa('[data-dia]', contenedor).forEach((boton) => {
      boton.addEventListener('click', () => {
        estado.fecha = boton.dataset.dia;
        estado.hora = null;
        pintar();
      });
    });

    qsa('[data-hora]', contenedor).forEach((boton) => {
      boton.addEventListener('click', () => {
        estado.hora = boton.dataset.hora;
        pintar();
      });
    });

    qsa('[data-semana]', contenedor).forEach((boton) => {
      boton.addEventListener('click', () => {
        estado.desplazamiento += Number(boton.dataset.semana);
        estado.fecha = null;
        estado.hora = null;
        pintar();
      });
    });

    qs('[data-mascota]', contenedor)?.addEventListener('change', (evento) => {
      estado.mascotaId = evento.target.value;
      pintar();
    });

    qs('[data-solicitar]', contenedor)?.addEventListener('click', () => {
      const sesion = usuarioActual();

      if (!sesion) {
        guardar(CLAVES.intencionReserva, {
          profesionalId: profesional.id,
          fecha: estado.fecha,
          hora: estado.hora,
        });
        const retorno = `${window.location.pathname}${window.location.search}`;
        mostrarNotificacion('Inicia sesión para completar tu reserva.', 'info');
        window.setTimeout(() => {
          window.location.href = `${RUTAS.acceso}?retorno=${encodeURIComponent(retorno)}`;
        }, 650);
        return;
      }

      if (sesion.rol !== 'familia') {
        mostrarNotificacion('Solo las cuentas de familia pueden solicitar servicios.', 'info');
        return;
      }

      if (!estado.mascotaId) {
        mostrarNotificacion('Selecciona una mascota para continuar.', 'error');
        return;
      }

      if (!estado.hora) {
        mostrarNotificacion('Selecciona un horario disponible.', 'error');
        return;
      }

      crearReserva({
        familiaId: sesion.id,
        profesionalId: profesional.id,
        mascotaId: estado.mascotaId,
        servicioId: profesional.tipoServicio,
        fecha: estado.fecha,
        hora: estado.hora,
        duracionMin: 60,
        precio: profesional.precio,
        notas: `Reserva solicitada desde el perfil de ${profesional.nombre}.`,
      });

      mostrarNotificacion('¡Solicitud enviada! El profesional la confirmará pronto.', 'exito');
      window.setTimeout(() => {
        window.location.href = RUTAS.panelFamilia;
      }, 900);
    });
  }

  pintar();
}
