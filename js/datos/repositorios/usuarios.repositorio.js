import { obtenerEstado } from '../../nucleo/almacen.js';

export function obtenerUsuarios() {
  return obtenerEstado().usuarios;
}

export function obtenerUsuarioPorId(id) {
  return obtenerEstado().usuarios.find((usuario) => usuario.id === id) ?? null;
}

export function obtenerUsuarioPorCorreo(correo) {
  const buscado = String(correo ?? '').trim().toLowerCase();
  return (
    obtenerEstado().usuarios.find((usuario) => usuario.correo.toLowerCase() === buscado) ?? null
  );
}
