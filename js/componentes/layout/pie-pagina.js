import { RUTAS } from '../../config.js';
import { qs } from '../../utilidades/dom.js';

export function renderizarPiePagina(contenedor = qs('#pie-pagina')) {
  if (!contenedor) return;

  contenedor.innerHTML = `
    <footer class="pie-pagina">
      <div class="contenedor">
        <div class="pie-pagina__rejilla">
          <div>
            <a class="pie-pagina__marca" href="${RUTAS.inicio}" aria-label="Petcare, ir al inicio">
              <img src="/assets/img/marca/isotipo-petcare.svg" alt="" width="40" height="40">
              <span>petcare</span>
            </a>
            <p class="pie-pagina__texto">Más tranquilidad para ti. Más bienestar para quien siempre está a tu lado.</p>
            <a class="pie-pagina__contacto" href="mailto:servicioalcliente@petcare.com">servicioalcliente@petcare.com</a>
            <a class="pie-pagina__contacto" href="tel:+571112224444">+57 111 222 4444</a>
          </div>

          <div>
            <h2 class="pie-pagina__titulo">Para tu mascota</h2>
            <a class="pie-pagina__enlace" href="${RUTAS.profesionales}?servicio=paseos">Paseos y compañía</a>
            <a class="pie-pagina__enlace" href="${RUTAS.profesionales}?servicio=veterinaria">Veterinaria</a>
            <a class="pie-pagina__enlace" href="${RUTAS.profesionales}?servicio=alojamiento">Alojamiento</a>
            <a class="pie-pagina__enlace" href="${RUTAS.profesionales}?servicio=peluqueria">Peluquería</a>
          </div>

          <div>
            <h2 class="pie-pagina__titulo">Somos Petcare</h2>
            <a class="pie-pagina__enlace" href="${RUTAS.inicio}#historias">Nuestra historia</a>
            <a class="pie-pagina__enlace" href="${RUTAS.acceso}?rol=profesional">Ser profesional</a>
            <a class="pie-pagina__enlace" href="${RUTAS.inicio}#preguntas">Centro de ayuda</a>
            <a class="pie-pagina__enlace" href="mailto:hola@petcare.com">Contacto</a>
          </div>
        </div>

        <div class="pie-pagina__legal">
          <span>© 2026 Petcare. Un producto con huella colombiana.</span>
          <div class="pie-pagina__legal-enlaces">
            <a href="#">Privacidad</a>
            <a href="#">Términos y condiciones</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}
