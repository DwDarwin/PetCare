import { escaparHtml } from '../../utilidades/dom.js';

export function renderizarValoracion(valor, opiniones = null) {
  const numero = Number(valor) || 0;
  const estrellas = Array.from({ length: 5 }, (_, indice) => {
    const rellena = indice < Math.round(numero);
    return `<i class="bi ${rellena ? 'bi-star-fill' : 'bi-star'}"></i>`;
  }).join('');

  const texto = opiniones === null
    ? numero.toFixed(1).replace('.', ',')
    : `${numero.toFixed(1).replace('.', ',')} · ${opiniones} opiniones`;

  return `
    <span class="valoracion" aria-label="Valoración ${texto} de 5">
      <span aria-hidden="true">${estrellas}</span>
      <span class="valoracion__texto">${escaparHtml(texto)}</span>
    </span>
  `;
}
