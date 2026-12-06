import { RUTAS } from '../../../js/config.js';

export default function Footer() {
  return (
    <footer className="pie-pagina">
      <div className="contenedor">
        <div className="pie-pagina__rejilla">
          <div>
            <a
              className="pie-pagina__marca"
              href={RUTAS.inicio}
              aria-label="Petcare, ir al inicio"
            >
              <img src="/assets/img/marca/isotipo-petcare.svg" alt="" width="40" height="40" />
              <span>petcare</span>
            </a>
            <p className="pie-pagina__texto">
              Más tranquilidad para ti. Más bienestar para quien siempre está a tu lado.
            </p>
            <a className="pie-pagina__contacto" href="mailto:servicioalcliente@petcare.com">
              servicioalcliente@petcare.com
            </a>
            <a className="pie-pagina__contacto" href="tel:+573102224444">
              +57 310 222 4444
            </a>
          </div>

          <div>
            <h2 className="pie-pagina__titulo">Para tu mascota</h2>
            <a className="pie-pagina__enlace" href={`${RUTAS.profesionales}?servicio=paseos`}>
              Paseos y compañía
            </a>
            <a className="pie-pagina__enlace" href={`${RUTAS.profesionales}?servicio=veterinaria`}>
              Veterinaria
            </a>
            <a className="pie-pagina__enlace" href={`${RUTAS.profesionales}?servicio=alojamiento`}>
              Alojamiento
            </a>
            <a className="pie-pagina__enlace" href={`${RUTAS.profesionales}?servicio=peluqueria`}>
              Peluquería
            </a>
          </div>

          <div>
            <h2 className="pie-pagina__titulo">Somos Petcare</h2>
            <a className="pie-pagina__enlace" href={`${RUTAS.inicio}#historias`}>
              Nuestra historia
            </a>
            <a className="pie-pagina__enlace" href={`${RUTAS.acceso}?rol=profesional`}>
              Ser profesional
            </a>
            <a className="pie-pagina__enlace" href={`${RUTAS.inicio}#preguntas`}>
              Centro de ayuda
            </a>
            <a className="pie-pagina__enlace" href="mailto:hola@petcare.com">
              Contacto
            </a>
          </div>
        </div>

        <div className="pie-pagina__legal">
          <span>© 2026 Petcare. Un producto con huella colombiana.</span>
          <div className="pie-pagina__legal-enlaces">
            <a href="#">Privacidad</a>
            <a href="#">Términos y condiciones</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
