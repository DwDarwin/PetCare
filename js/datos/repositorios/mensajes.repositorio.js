import { actualizar, obtenerEstado } from '../../nucleo/almacen.js';

export function obtenerMensajesDeUsuario(usuarioId) {
  return obtenerEstado().mensajes.filter((mensaje) => mensaje.usuarioId === usuarioId);
}

export function contarMensajesNuevos(usuarioId) {
  return obtenerMensajesDeUsuario(usuarioId).filter((mensaje) => !mensaje.leido).length;
}

export function marcarMensajeLeido(id) {
  actualizar((estado) => {
    const mensaje = estado.mensajes.find((candidato) => candidato.id === id);
    if (mensaje) mensaje.leido = true;
  });
}
