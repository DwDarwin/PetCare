import { RUTAS } from '../../js/config.js';
import { alternarFavorito, esFavorito } from '../../js/datos/repositorios/favoritos.repositorio.js';
import { usuarioActual } from '../../js/nucleo/sesion.js';
import { mostrarNotificacion } from '../../js/componentes/ui/notificacion.js';
import { useEstado } from './useEstado.js';

/**
 * Estado del botón de favorito de un profesional y su acción.
 * Mantiene el comportamiento actual: solo las cuentas de familia
 * pueden guardar favoritos.
 */
export function useFavorito(profesionalId) {
  useEstado();

  const usuario = usuarioActual();
  const usuarioId = usuario?.rol === 'familia' ? usuario.id : null;
  const favorito = usuarioId ? esFavorito(usuarioId, profesionalId) : false;

  function alternar() {
    const usuarioActivo = usuarioActual();

    if (!usuarioActivo) {
      mostrarNotificacion('Inicia sesión para guardar tus favoritos.', 'info');
      const retorno = `${window.location.pathname}${window.location.search}`;
      window.setTimeout(() => {
        window.location.href = `${RUTAS.acceso}?retorno=${encodeURIComponent(retorno)}`;
      }, 700);
      return;
    }

    if (usuarioActivo.rol !== 'familia') {
      mostrarNotificacion('Solo las cuentas de familia pueden guardar favoritos.', 'info');
      return;
    }

    const agregado = alternarFavorito(usuarioActivo.id, profesionalId);
    mostrarNotificacion(
      agregado ? 'Guardado en tus favoritos.' : 'Eliminado de tus favoritos.',
      agregado ? 'exito' : 'info',
    );
  }

  return { favorito, alternar };
}
