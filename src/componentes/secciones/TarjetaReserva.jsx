import { useMemo, useState } from 'react';
import { CLAVES, RUTAS } from '../../../js/config.js';
import { obtenerMascotasDeFamilia } from '../../../js/datos/repositorios/mascotas.repositorio.js';
import { crearReserva, obtenerReservasDeProfesional } from '../../../js/datos/repositorios/reservas.repositorio.js';
import { usuarioActual } from '../../../js/nucleo/sesion.js';
import { guardar } from '../../../js/nucleo/almacenamiento.js';
import {
  formatearFechaLarga,
  generarProximosDias,
  hoyISO,
  sumarDias,
} from '../../../js/utilidades/fechas.js';
import { formatearMoneda } from '../../../js/utilidades/formato.js';
import { mostrarNotificacion } from '../../../js/componentes/ui/notificacion.js';
import { useEstado } from '../../hooks/useEstado.js';
import { useSesion } from '../../hooks/useSesion.js';

const HORARIOS = ['09:00', '10:00', '11:00', '15:00', '16:00', '17:00'];

function estaOcupado(reservas, fecha, hora) {
  return reservas.some(
    (reserva) => reserva.fecha === fecha && reserva.hora === hora && reserva.estado !== 'cancelada',
  );
}

function esPasado(fecha, hora) {
  if (fecha !== hoyISO()) return false;
  const ahora = new Date();
  const [horas, minutos] = hora.split(':').map(Number);
  return horas * 60 + minutos <= ahora.getHours() * 60 + ahora.getMinutes();
}

/**
 * Tarjeta de reserva del detalle de servicio. Conserva la lógica de
 * selección de semana, día, horario y mascota del componente original.
 */
export default function TarjetaReserva({ profesional, intencion = null }) {
  useEstado();
  const usuario = useSesion();
  const mascotas = usuario?.rol === 'familia' ? obtenerMascotasDeFamilia(usuario.id) : [];
  const reservas = obtenerReservasDeProfesional(profesional.id);

  const [desplazamiento, setDesplazamiento] = useState(0);
  const [fecha, setFecha] = useState(() => intencion?.fecha ?? null);
  const [hora, setHora] = useState(() => intencion?.hora ?? null);
  const [mascotaId, setMascotaId] = useState(() => mascotas[0]?.id ?? '');

  const dias = useMemo(
    () => generarProximosDias(4, sumarDias(new Date(), desplazamiento * 7)),
    [desplazamiento],
  );

  const fechaValida = Boolean(fecha) && dias.some((dia) => dia.iso === fecha);
  const fechaActiva = fechaValida ? fecha : dias[0].iso;
  // Igual que la versión imperativa: si aún no se eligió un día, se usa el
  // primero de la semana y la hora elegida se aplica directamente a ese día.
  const horaActiva = fechaValida || !fecha ? hora : null;
  const mascotaActiva = mascotas.find((mascota) => mascota.id === mascotaId) ?? null;

  function cambiarSemana(delta) {
    setDesplazamiento((actual) => actual + delta);
    setFecha(null);
    setHora(null);
  }

  function elegirDia(dia) {
    setFecha(dia);
    setHora(null);
  }

  function solicitar() {
    const sesion = usuarioActual();

    if (!sesion) {
      guardar(CLAVES.intencionReserva, {
        profesionalId: profesional.id,
        fecha: fechaActiva,
        hora: horaActiva,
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

    if (!mascotaId) {
      mostrarNotificacion('Selecciona una mascota para continuar.', 'error');
      return;
    }

    if (!horaActiva) {
      mostrarNotificacion('Selecciona un horario disponible.', 'error');
      return;
    }

    crearReserva({
      familiaId: sesion.id,
      profesionalId: profesional.id,
      mascotaId,
      servicioId: profesional.tipoServicio,
      fecha: fechaActiva,
      hora: horaActiva,
      duracionMin: 60,
      precio: profesional.precio,
      notas: `Reserva solicitada desde el perfil de ${profesional.nombre}.`,
    });

    mostrarNotificacion('¡Solicitud enviada! El profesional la confirmará pronto.', 'exito');
    window.setTimeout(() => {
      window.location.href = RUTAS.panelFamilia;
    }, 900);
  }

  return (
    <div className="tarjeta tarjeta-reserva">
      <h2 className="tarjeta-reserva__titulo">Solicita este {profesional.unidadPrecio}</h2>
      <p className="tarjeta-reserva__precio">
        <span className="precio">{formatearMoneda(profesional.precio)}</span>
        <span className="tarjeta-reserva__unidad">/ {profesional.unidadPrecio}</span>
      </p>
      <p className="tarjeta-reserva__duracion">60 minutos de cuidado individual</p>

      <div className="tarjeta-reserva__seccion">
        <div className="calendario-cabecera">
          <p className="calendario-cabecera__mes">{dias[0].mes}</p>
          <div className="d-flex gap-1">
            <button
              className="calendario-cabecera__flecha"
              type="button"
              data-semana="-1"
              aria-label="Semana anterior"
              onClick={() => cambiarSemana(-1)}
            >
              <i className="bi bi-chevron-left" aria-hidden="true" />
            </button>
            <button
              className="calendario-cabecera__flecha"
              type="button"
              data-semana="1"
              aria-label="Semana siguiente"
              onClick={() => cambiarSemana(1)}
            >
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="calendario-semana" role="group" aria-label="Días disponibles">
          {dias.map((dia) => (
            <button
              key={dia.iso}
              className={`dia-calendario ${fechaActiva === dia.iso ? 'activo' : ''}`}
              type="button"
              data-dia={dia.iso}
              aria-pressed={fechaActiva === dia.iso}
              onClick={() => elegirDia(dia.iso)}
            >
              <span>{dia.diaSemana}</span>
              <strong>{dia.diaNumero}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="tarjeta-reserva__seccion">
        <p className="tarjeta-reserva__subtitulo">{formatearFechaLarga(fechaActiva)}</p>
        <div className="franjas-horarias" role="group" aria-label="Horarios disponibles">
          {HORARIOS.map((horario) => {
            const ocupado = estaOcupado(reservas, fechaActiva, horario) || esPasado(fechaActiva, horario);
            return (
              <button
                key={horario}
                className={`franja ${horaActiva === horario ? 'activa' : ''}`}
                type="button"
                data-hora={horario}
                disabled={ocupado}
                aria-pressed={horaActiva === horario}
                onClick={() => setHora(horario)}
              >
                {horario}
              </button>
            );
          })}
        </div>
        <p className="campo__ayuda mt-2 mb-0">Las horas tachadas ya no están disponibles.</p>
      </div>

      <div className="tarjeta-reserva__seccion">
        <p className="tarjeta-reserva__subtitulo">¿Para quién es el cuidado?</p>
        {mascotas.length > 0 ? (
          <select
            className="campo__control"
            data-mascota
            aria-label="Mascota"
            value={mascotaId}
            onChange={(evento) => setMascotaId(evento.target.value)}
          >
            {mascotas.map((mascota) => (
              <option key={mascota.id} value={mascota.id}>{mascota.nombre}</option>
            ))}
          </select>
        ) : (
          <div className="alerta alerta--info">
            <i className="bi bi-info-circle" aria-hidden="true" />
            <p>Inicia sesión como familia para elegir a tu mascota.</p>
          </div>
        )}
      </div>

      <div className="resumen-reserva">
        <div className="resumen-reserva__fila">
          <span>Tu próximo cuidado</span>
          <strong>
            {formatearFechaLarga(fechaActiva)}
            {horaActiva ? ` · ${horaActiva}` : ''}
          </strong>
        </div>
        <div className="resumen-reserva__fila">
          <span>Mascota</span>
          <strong>{mascotaActiva?.nombre ?? 'Sin seleccionar'}</strong>
        </div>
        <div className="resumen-reserva__fila resumen-reserva__fila--total">
          <span>Total</span>
          <span>{formatearMoneda(profesional.precio)}</span>
        </div>
      </div>

      <button
        className="boton boton--primario boton--bloque mt-3"
        type="button"
        data-solicitar
        disabled={!horaActiva}
        onClick={solicitar}
      >
        Solicitar servicio <i className="bi bi-arrow-right" aria-hidden="true" />
      </button>
      <p className="tarjeta-reserva__nota">El profesional confirmará tu solicitud antes del servicio.</p>
      <a className="tarjeta-reserva__ayuda" href="mailto:hola@petcare.com">
        <i className="bi bi-chat-dots me-1" aria-hidden="true" /> ¿Tienes dudas? Habla con Petcare
      </a>
    </div>
  );
}
