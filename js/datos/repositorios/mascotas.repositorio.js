import { obtenerEstado } from '../../nucleo/almacen.js';

export function obtenerMascotasDeFamilia(familiaId) {
  return obtenerEstado().mascotas.filter((mascota) => mascota.familiaId === familiaId);
}

export function obtenerMascotaPorId(id) {
  return obtenerEstado().mascotas.find((mascota) => mascota.id === id) ?? null;
}
