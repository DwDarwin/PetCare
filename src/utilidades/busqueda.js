import { RUTAS } from '../../js/config.js';

/**
 * Construye la URL del catálogo a partir de los filtros del buscador.
 * Se mantiene como función pura para poder probarla de forma aislada.
 */
export function construirUrlBusqueda({ servicio = '', ubicacion = '', fecha = '' } = {}) {
  const parametros = new URLSearchParams();

  if (servicio) parametros.set('servicio', servicio);
  if (ubicacion) parametros.set('ubicacion', ubicacion);
  if (fecha) parametros.set('fecha', fecha);

  const consulta = parametros.toString();
  return `${RUTAS.profesionales}${consulta ? `?${consulta}` : ''}`;
}
