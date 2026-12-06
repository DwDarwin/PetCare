import { obtenerEstado } from '../../nucleo/almacen.js';

export function obtenerServicios() {
  return obtenerEstado().servicios;
}

export function obtenerServicioPorId(id) {
  return obtenerEstado().servicios.find((servicio) => servicio.id === id) ?? null;
}
