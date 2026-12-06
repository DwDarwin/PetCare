export const qs = (selector, raiz = document) => raiz.querySelector(selector);

export const qsa = (selector, raiz = document) => Array.from(raiz.querySelectorAll(selector));

export function escaparHtml(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (caracter) => {
    const mapa = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return mapa[caracter];
  });
}

export function crearElemento(html) {
  const plantilla = document.createElement('template');
  plantilla.innerHTML = html.trim();
  return plantilla.content.firstElementChild;
}

export function debounce(funcion, espera = 250) {
  let temporizador;
  return (...argumentos) => {
    window.clearTimeout(temporizador);
    temporizador = window.setTimeout(() => funcion(...argumentos), espera);
  };
}

export function mostrar(elemento, visible = true) {
  if (!elemento) return;
  elemento.hidden = !visible;
}

export function establecerTexto(elemento, texto) {
  if (elemento) elemento.textContent = texto;
}

export function establecerHtml(elemento, html) {
  if (elemento) elemento.innerHTML = html;
}
