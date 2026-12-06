import { useState } from 'react';
import { construirUrlBusqueda } from '../utilidades/busqueda.js';

/**
 * Estado y envío del buscador. Si recibe `alBuscar`, delega la acción
 * en la página; si no, navega al catálogo con los filtros en la URL.
 */
export function useBuscador({ valoresIniciales = {}, alBuscar = null } = {}) {
  const [servicio, setServicio] = useState(valoresIniciales.servicio ?? '');
  const [ubicacion, setUbicacion] = useState(valoresIniciales.ubicacion ?? '');
  const [fecha, setFecha] = useState(valoresIniciales.fecha ?? '');

  function enviar(evento) {
    if (evento) evento.preventDefault();

    const filtros = {
      servicio,
      ubicacion: ubicacion.trim(),
      fecha,
    };

    if (typeof alBuscar === 'function') {
      alBuscar(filtros);
      return;
    }

    window.location.assign(construirUrlBusqueda(filtros));
  }

  return {
    servicio,
    setServicio,
    ubicacion,
    setUbicacion,
    fecha,
    setFecha,
    enviar,
  };
}
