import { usuarios } from './usuarios.js';
import { profesionales } from './profesionales.js';
import { servicios } from './servicios.js';
import { mascotas } from './mascotas.js';
import { crearReservas } from './reservas.js';
import { mensajes } from './mensajes.js';
import { favoritos } from './favoritos.js';
import { resenas } from './resenas.js';

function clonar(valor) {
  if (typeof structuredClone === 'function') return structuredClone(valor);
  return JSON.parse(JSON.stringify(valor));
}

export function crearEstadoInicial() {
  return {
    usuarios: clonar(usuarios),
    profesionales: clonar(profesionales),
    servicios: clonar(servicios),
    mascotas: clonar(mascotas),
    reservas: crearReservas(),
    mensajes: clonar(mensajes),
    favoritos: clonar(favoritos),
    resenas: clonar(resenas),
    meta: {
      creadoEn: new Date().toISOString(),
      version: 1,
    },
  };
}
