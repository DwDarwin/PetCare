import { actualizar, obtenerEstado } from '../../nucleo/almacen.js';
import { crearReservaDemo, ordenarReservas } from '../../dominio/servicios/reservas.js';

export function obtenerReservas() {
  return obtenerEstado().reservas;
}

export function obtenerReservaPorId(id) {
  return obtenerEstado().reservas.find((reserva) => reserva.id === id) ?? null;
}

export function obtenerReservasDeFamilia(familiaId) {
  return ordenarReservas(
    obtenerEstado().reservas.filter((reserva) => reserva.familiaId === familiaId),
  );
}

export function obtenerReservasDeProfesional(profesionalId) {
  return ordenarReservas(
    obtenerEstado().reservas.filter((reserva) => reserva.profesionalId === profesionalId),
  );
}

export function crearReserva(datos) {
  const reserva = crearReservaDemo(datos);

  actualizar((estado) => {
    estado.reservas.push(reserva);
  });

  return reserva;
}

export function actualizarEstadoReserva(id, nuevoEstado) {
  let reservaActualizada = null;

  actualizar((estado) => {
    const reserva = estado.reservas.find((candidata) => candidata.id === id);
    if (!reserva) return;
    reserva.estado = nuevoEstado;
    reservaActualizada = reserva;
  });

  return reservaActualizada;
}
