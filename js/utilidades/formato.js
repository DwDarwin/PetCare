const FORMATO_NUMERO = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
});

export function formatearMoneda(valor) {
  const numero = Number(valor);
  return `$ ${FORMATO_NUMERO.format(Number.isFinite(numero) ? numero : 0)}`;
}

export function formatearNumero(valor) {
  const numero = Number(valor);
  return FORMATO_NUMERO.format(Number.isFinite(numero) ? numero : 0);
}

export function formatearValoracion(valor) {
  const numero = Number(valor);
  return (Number.isFinite(numero) ? numero : 0).toFixed(1).replace('.', ',');
}

export function formatearDistancia(kilometros) {
  const numero = Number(kilometros);
  if (!Number.isFinite(numero)) return '';
  return `a ${numero.toFixed(1).replace('.', ',')} km`;
}

export function obtenerIniciales(nombre = '') {
  const partes = String(nombre).trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
}

export function pluralizar(cantidad, singular, plural) {
  return Number(cantidad) === 1 ? singular : plural;
}

export function truncar(texto, maximo = 120) {
  const valor = String(texto ?? '');
  return valor.length > maximo ? `${valor.slice(0, maximo).trim()}…` : valor;
}
