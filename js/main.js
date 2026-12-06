import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

import { renderizarBarraNavegacion } from './componentes/layout/barra-navegacion.js';
import { renderizarPiePagina } from './componentes/layout/pie-pagina.js';
import { qs } from './utilidades/dom.js';

renderizarBarraNavegacion();
renderizarPiePagina();

if (!qs('#contenedor-notificaciones')) {
  const contenedor = document.createElement('div');
  contenedor.id = 'contenedor-notificaciones';
  contenedor.setAttribute('aria-live', 'polite');
  document.body.appendChild(contenedor);
}
