import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

import { createRoot } from 'react-dom/client';
import { qs } from '../../js/utilidades/dom.js';
import Footer from '../componentes/layout/Footer.jsx';
import Navbar from '../componentes/layout/Navbar.jsx';

function montar(selector, componente) {
  const contenedor = qs(selector);
  if (!contenedor) return;
  createRoot(contenedor).render(componente);
}

/**
 * Monta el layout compartido y la página React en una entrada MPA.
 */
export function montarPagina(Pagina) {
  montar('#barra-navegacion', <Navbar />);
  montar('#pie-pagina', <Footer />);
  montar('#contenido', <Pagina />);
}
