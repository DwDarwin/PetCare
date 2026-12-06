const FORMATO_FECHA = new Intl.DateTimeFormat('es-CO', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const FORMATO_FECHA_LARGA = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const FORMATO_DIA = new Intl.DateTimeFormat('es-CO', {
  weekday: 'short',
});

const FORMATO_MES = new Intl.DateTimeFormat('es-CO', {
  month: 'long',
  year: 'numeric',
});

export function aISO(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function hoyISO() {
  return aISO(new Date());
}

export function aFecha(fechaISO) {
  return new Date(`${fechaISO}T12:00:00`);
}

export function sumarDias(fecha, dias) {
  const copia = new Date(fecha);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

export function sumarDiasISO(fechaISO, dias) {
  return aISO(sumarDias(aFecha(fechaISO), dias));
}

export function inicioSemana(fecha = new Date()) {
  const copia = new Date(fecha);
  const dia = copia.getDay();
  const diferencia = dia === 0 ? -6 : 1 - dia;
  copia.setDate(copia.getDate() + diferencia);
  copia.setHours(0, 0, 0, 0);
  return copia;
}

export function finSemana(fecha = new Date()) {
  const copia = inicioSemana(fecha);
  copia.setDate(copia.getDate() + 6);
  return copia;
}

export function estaEnSemanaActual(fechaISO) {
  const inicio = aISO(inicioSemana());
  const fin = aISO(finSemana());
  return fechaISO >= inicio && fechaISO <= fin;
}

export function esHoy(fechaISO) {
  return fechaISO === hoyISO();
}

export function formatearFecha(fechaISO) {
  return FORMATO_FECHA.format(aFecha(fechaISO)).replace('.', '');
}

export function formatearFechaLarga(fechaISO) {
  const texto = FORMATO_FECHA_LARGA.format(aFecha(fechaISO));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatearDia(fechaISO) {
  return FORMATO_DIA.format(aFecha(fechaISO)).replace('.', '');
}

export function formatearMes(fecha = new Date()) {
  const texto = FORMATO_MES.format(fecha);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function generarProximosDias(cantidad = 4, desde = new Date()) {
  return Array.from({ length: cantidad }, (_, indice) => {
    const fecha = sumarDias(desde, indice);
    return {
      iso: aISO(fecha),
      diaSemana: FORMATO_DIA.format(fecha).replace('.', ''),
      diaNumero: String(fecha.getDate()).padStart(2, '0'),
      mes: FORMATO_MES.format(fecha),
    };
  });
}

export function combinarFechaHora(fechaISO, hora) {
  return new Date(`${fechaISO}T${hora}:00`);
}
