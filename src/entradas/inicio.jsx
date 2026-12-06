import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';

import { createRoot } from 'react-dom/client';
import { qs } from '../../js/utilidades/dom.js';
import Footer from '../componentes/layout/Footer.jsx';
import Navbar from '../componentes/layout/Navbar.jsx';
import InicioPage from '../paginas/InicioPage.jsx';

function montar(selector, componente) {
  const contenedor = qs(selector);
  if (!contenedor) return;
  createRoot(contenedor).render(componente);
}

montar('#barra-navegacion', <Navbar />);
montar('#pie-pagina', <Footer />);
montar('#contenido', <InicioPage />);
