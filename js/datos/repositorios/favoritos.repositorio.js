import { actualizar, obtenerEstado } from '../../nucleo/almacen.js';

export function obtenerFavoritosDeUsuario(usuarioId) {
  return obtenerEstado().favoritos.filter((favorito) => favorito.usuarioId === usuarioId);
}

export function esFavorito(usuarioId, profesionalId) {
  return obtenerEstado().favoritos.some(
    (favorito) =>
      favorito.usuarioId === usuarioId && favorito.profesionalId === profesionalId,
  );
}

export function alternarFavorito(usuarioId, profesionalId) {
  let agregado = false;

  actualizar((estado) => {
    const indice = estado.favoritos.findIndex(
      (favorito) =>
        favorito.usuarioId === usuarioId && favorito.profesionalId === profesionalId,
    );

    if (indice >= 0) {
      estado.favoritos.splice(indice, 1);
      agregado = false;
      return;
    }

    estado.favoritos.push({ usuarioId, profesionalId });
    agregado = true;
  });

  return agregado;
}
