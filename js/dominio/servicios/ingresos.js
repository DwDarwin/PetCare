import { estaEnSemanaActual, hoyISO } from '../../utilidades/fechas.js';

export function calcularReservasSemana(reservas, profesionalId) {
  return reservas.filter(
    (reserva) =>
      reserva.profesionalId === profesionalId &&
      reserva.estado !== 'cancelada' &&
      estaEnSemanaActual(reserva.fecha),
  ).length;
}

export function calcularIngresosSemana(reservas, profesionalId) {
  return reservas
    .filter(
      (reserva) =>
        reserva.profesionalId === profesionalId &&
        reserva.estado === 'completada' &&
        estaEnSemanaActual(reserva.fecha),
    )
    .reduce((total, reserva) => total + Number(reserva.precio ?? 0), 0);
}

export function calcularIngresosMes(reservas, profesionalId, fecha = hoyISO()) {
  const mes = fecha.slice(0, 7);
  return reservas
    .filter(
      (reserva) =>
        reserva.profesionalId === profesionalId &&
        reserva.estado !== 'cancelada' &&
        reserva.fecha.startsWith(mes),
    )
    .reduce((total, reserva) => total + Number(reserva.precio ?? 0), 0);
}

export function calcularComision(total, porcentaje = 0.2) {
  return Math.round(total * porcentaje);
}

export function calcularNeto(total, porcentaje = 0.2) {
  return total - calcularComision(total, porcentaje);
}
