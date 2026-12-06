import { RUTAS } from '../../../js/config.js';
import { cerrarSesion } from '../../../js/nucleo/sesion.js';
import { obtenerIniciales } from '../../../js/utilidades/formato.js';
import { mostrarNotificacion } from '../../../js/componentes/ui/notificacion.js';
import { useSesion } from '../../hooks/useSesion.js';

function claseActiva(pagina, actual) {
  return pagina === actual ? 'activo' : '';
}

export default function Navbar() {
  const usuario = useSesion();
  const pagina = document.body.dataset.pagina ?? '';
  const rutaPanel = usuario?.rol === 'profesional'
    ? RUTAS.panelProfesional
    : RUTAS.panelFamilia;

  function manejarCierreSesion() {
    cerrarSesion();
    mostrarNotificacion('Sesión cerrada. Hasta pronto.', 'exito');
    window.setTimeout(() => {
      window.location.href = RUTAS.inicio;
    }, 450);
  }

  return (
    <>
      <nav className="barra-navegacion" aria-label="Navegación principal">
        <div className="contenedor barra-navegacion__contenido">
          <a className="marca" href={RUTAS.inicio} aria-label="Petcare, ir al inicio">
            <img src="/assets/img/marca/isotipo-petcare.svg" alt="" width="40" height="40" />
            <span className="marca__texto">petcare</span>
          </a>

          <ul className="menu-principal">
            <li>
              <a
                className={`menu-principal__enlace ${claseActiva('inicio', pagina)}`}
                href={RUTAS.inicio}
              >
                Inicio
              </a>
            </li>
            <li>
              <a className="menu-principal__enlace" href={`${RUTAS.inicio}#servicios`}>
                Servicios
              </a>
            </li>
            <li>
              <a
                className={`menu-principal__enlace ${claseActiva('profesionales', pagina)}`}
                href={RUTAS.profesionales}
              >
                Catálogo
              </a>
            </li>
            <li>
              <a className="menu-principal__enlace" href={`${RUTAS.acceso}?rol=profesional`}>
                Para profesionales
              </a>
            </li>
          </ul>

          <div className="acciones-navbar">
            {usuario ? (
              <>
                <a className="boton boton--contorno boton--sm solo-escritorio" href={rutaPanel}>
                  Mi panel
                </a>
                <div className="dropdown">
                  <button
                    className="avatar-menu"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <span className="avatar">{obtenerIniciales(usuario.nombre)}</span>
                    <span className="solo-escritorio">{usuario.nombre.split(' ')[0]}</span>
                    <i className="bi bi-chevron-down solo-escritorio" aria-hidden="true" />
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <span className="dropdown-header">{usuario.nombre}</span>
                    </li>
                    <li>
                      <a className="dropdown-item" href={rutaPanel}>
                        <i className="bi bi-grid" /> Mi panel
                      </a>
                    </li>
                    <li>
                      <hr className="dropdown-divider" />
                    </li>
                    <li>
                      <button className="dropdown-item" type="button" onClick={manejarCierreSesion}>
                        <i className="bi bi-box-arrow-right" /> Cerrar sesión
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <a className="menu-principal__enlace solo-escritorio" href={RUTAS.acceso}>
                  Iniciar sesión
                </a>
                <a className="boton boton--primario boton--sm solo-escritorio" href={RUTAS.profesionales}>
                  Encontrar cuidado
                </a>
              </>
            )}

            <button
              className="boton-menu"
              type="button"
              data-bs-toggle="offcanvas"
              data-bs-target="#menu-movil"
              aria-controls="menu-movil"
              aria-label="Abrir menú"
            >
              <i className="bi bi-list" aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="menu-movil"
        aria-labelledby="menu-movil-titulo"
      >
        <div className="offcanvas-header">
          <h2 className="offcanvas-title h5" id="menu-movil-titulo">
            Menú
          </h2>
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Cerrar menú"
          />
        </div>
        <div className="offcanvas-body">
          <nav aria-label="Navegación móvil">
            <a className="menu-movil__enlace" href={RUTAS.inicio}>
              Inicio <i className="bi bi-arrow-right" />
            </a>
            <a className="menu-movil__enlace" href={`${RUTAS.inicio}#servicios`}>
              Servicios <i className="bi bi-arrow-right" />
            </a>
            <a className="menu-movil__enlace" href={RUTAS.profesionales}>
              Catálogo <i className="bi bi-arrow-right" />
            </a>
            <a className="menu-movil__enlace" href={`${RUTAS.acceso}?rol=profesional`}>
              Para profesionales <i className="bi bi-arrow-right" />
            </a>
          </nav>
          <div className="menu-movil__acciones">
            {usuario ? (
              <>
                <a className="boton boton--primario boton--bloque" href={rutaPanel}>
                  Mi panel
                </a>
                <button
                  className="boton boton--contorno boton--bloque"
                  type="button"
                  onClick={manejarCierreSesion}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <a className="boton boton--primario boton--bloque" href={RUTAS.acceso}>
                  Iniciar sesión
                </a>
                <a className="boton boton--contorno boton--bloque" href={RUTAS.profesionales}>
                  Encontrar cuidado
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
