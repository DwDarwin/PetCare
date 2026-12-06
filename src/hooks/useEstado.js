import { useSyncExternalStore } from 'react';
import { obtenerEstado, suscribir } from '../../js/nucleo/almacen.js';

/**
 * Suscribe un componente al almacén de la aplicación.
 * Devuelve el estado actual y vuelve a renderizar cuando cambia.
 */
export function useEstado() {
  return useSyncExternalStore(suscribir, obtenerEstado, obtenerEstado);
}
