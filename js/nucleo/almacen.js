import { CLAVES, VERSION_ESQUEMA } from '../config.js';
import { crearEstadoInicial } from '../datos/semilla/index.js';
import { guardar, leer, eliminar } from './almacenamiento.js';

function clonar(valor) {
  if (typeof structuredClone === 'function') return structuredClone(valor);
  return JSON.parse(JSON.stringify(valor));
}

function cargarEstado() {
  const version = leer(CLAVES.version);
  const guardado = leer(CLAVES.estado);

  if (version === VERSION_ESQUEMA && guardado) {
    return guardado;
  }

  const inicial = crearEstadoInicial();
  guardar(CLAVES.estado, inicial);
  guardar(CLAVES.version, VERSION_ESQUEMA);
  return inicial;
}

let estado = cargarEstado();
const suscriptores = new Set();

export function obtenerEstado() {
  return estado;
}

export function guardarEstado() {
  guardar(CLAVES.estado, estado);
}

export function actualizar(receta) {
  const copia = clonar(estado);
  const resultado = receta(copia);
  estado = resultado ?? copia;
  guardarEstado();
  suscriptores.forEach((suscriptor) => suscriptor(estado));
  return estado;
}

export function suscribir(suscriptor) {
  suscriptores.add(suscriptor);
  return () => suscriptores.delete(suscriptor);
}

export function restablecerDemo() {
  eliminar(CLAVES.estado);
  eliminar(CLAVES.version);
  eliminar(CLAVES.sesion);
  eliminar(CLAVES.intencionReserva);
  estado = crearEstadoInicial();
  guardarEstado();
  guardar(CLAVES.version, VERSION_ESQUEMA);
  suscriptores.forEach((suscriptor) => suscriptor(estado));
  return estado;
}
