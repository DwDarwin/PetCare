import { usuarioActual } from '../../js/nucleo/sesion.js';
import { useEstado } from './useEstado.js';

/**
 * Devuelve el usuario con sesión activa y se mantiene sincronizado
 * con los cambios del almacén.
 */
export function useSesion() {
  useEstado();
  return usuarioActual();
}
