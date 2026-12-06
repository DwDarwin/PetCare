import { actualizar, obtenerEstado } from '../../nucleo/almacen.js';

export function obtenerProfesionales() {
  return obtenerEstado().profesionales;
}

export function obtenerProfesionalPorId(id) {
  return obtenerEstado().profesionales.find((profesional) => profesional.id === id) ?? null;
}

export function obtenerProfesionalPorUsuario(usuarioId) {
  return (
    obtenerEstado().profesionales.find((profesional) => profesional.usuarioId === usuarioId) ??
    null
  );
}

export function actualizarProfesional(id, cambios) {
  let actualizado = null;

  actualizar((estado) => {
    const profesional = estado.profesionales.find((candidato) => candidato.id === id);
    if (!profesional) return;
    Object.assign(profesional, cambios);
    actualizado = profesional;
  });

  return actualizado;
}
