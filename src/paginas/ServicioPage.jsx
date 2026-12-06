import { useEffect } from 'react';
import { CLAVES, RUTAS } from '../../js/config.js';
import { obtenerProfesionalPorId } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { obtenerServicioPorId } from '../../js/datos/repositorios/servicios.repositorio.js';
import { leer } from '../../js/nucleo/almacenamiento.js';
import { useFavorito } from '../hooks/useFavorito.js';
import TarjetaReserva from '../componentes/secciones/TarjetaReserva.jsx';
import Valoracion from '../componentes/ui/Valoracion.jsx';

function NoEncontrado() {
  return (
    <section className="seccion">
      <div className="contenedor">
        <div className="estado-vacio">
          <i className="bi bi-search" aria-hidden="true" />
          <h1 className="h3">No encontramos este perfil</h1>
          <p>El enlace puede estar incompleto o el profesional ya no está disponible.</p>
          <a className="boton boton--primario" href={RUTAS.profesionales}>Ver todos los profesionales</a>
        </div>
      </div>
    </section>
  );
}

function Insignias({ profesional }) {
  return (
    <div className="galeria-servicio__insignias">
      {profesional.masReservado && <span className="insignia">Más reservada</span>}
      {profesional.verificado && (
        <span className="insignia insignia--clara">
          <i className="bi bi-patch-check-fill" aria-hidden="true" /> Verificado
        </span>
      )}
    </div>
  );
}

function DetalleProfesional({ profesional }) {
  const { favorito, alternar } = useFavorito(profesional.id);

  return (
    <>
      <section className="detalle-heroe">
        <div className="contenedor">
          <a
            className="enlace-volver texto-pequeno"
            id="enlace-volver"
            href={`${RUTAS.profesionales}?servicio=${encodeURIComponent(profesional.tipoServicio)}`}
          >
            <i className="bi bi-arrow-left me-1" aria-hidden="true" /> Volver a servicios
          </a>
          <ul className="migas-pan mt-2" id="migas-servicio">
            <li><a href={RUTAS.inicio}>Inicio</a></li>
            <li><a href={RUTAS.profesionales}>Servicios</a></li>
            <li>
              <a href={`${RUTAS.profesionales}?servicio=${encodeURIComponent(profesional.tipoServicio)}`}>
                {obtenerServicioPorId(profesional.tipoServicio)?.nombre ?? 'Servicios'}
              </a>
            </li>
            <li>{profesional.nombre}</li>
          </ul>
          <p className="heroe__etiqueta" id="etiqueta-servicio">
            {obtenerServicioPorId(profesional.tipoServicio)?.titulo ?? profesional.especialidad}
            {' · Cuidado con confianza'}
          </p>
          <h1 className="detalle-heroe__titulo" id="titulo-servicio">{profesional.especialidad}</h1>
          <p className="detalle-heroe__texto" id="texto-servicio">
            Un cuidado a su ritmo. Tranquilidad para ti.
          </p>
        </div>
      </section>

      <section className="contenedor detalle-layout">
        <div className="detalle-columna">
          <div className="galeria-servicio" id="galeria-servicio">
            <img src={profesional.imagen} alt={profesional.nombre} />
            <Insignias profesional={profesional} />
            <button
              className={`galeria-servicio__favorito ${favorito ? 'activo' : ''}`}
              type="button"
              data-favorito-servicio
              aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              aria-pressed={favorito}
              onClick={alternar}
            >
              <i className={`bi ${favorito ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
            </button>
          </div>

          <article className="tarjeta">
            <div className="tarjeta__cuerpo" id="sobre-servicio">
              <h2 className="detalle-seccion__titulo">Sobre este servicio</h2>
              <p className="detalle-seccion__texto">{profesional.descripcion}</p>
              <p className="detalle-seccion__texto">
                Incluye recogida y regreso a domicilio, un paseo individual de 60 minutos y fotos al
                terminar para que sepas cómo estuvo su día.
              </p>
              <hr className="separador" />
              <h3 className="h5 mb-3">¿Qué incluye?</h3>
              <ul className="lista-incluye">
                {(profesional.incluye ?? []).map((item) => (
                  <li className="incluye-item" key={`${item.titulo}-${item.detalle}`}>
                    <i className={`bi ${item.icono}`} aria-hidden="true" />
                    <strong>{item.titulo}</strong>
                    <span>{item.detalle}</span>
                  </li>
                ))}
              </ul>
              <div className="nota-servicio">
                <strong>Prepara su próximo buen día.</strong><br />
                Ten a mano su correa o arnés y cuéntale a {profesional.nombre.split(' ')[0]} sus
                rutinas y cuidados especiales.
              </div>
            </div>
          </article>

          <article className="tarjeta">
            <div className="tarjeta__cuerpo" id="perfil-cuidador">
              <h2 className="detalle-seccion__titulo">Conoce a tu cuidador</h2>
              <div className="perfil-cuidador">
                <div className="perfil-cuidador__avatar">
                  <img src={profesional.imagen} alt={profesional.nombre} />
                </div>
                <div>
                  <h3 className="perfil-cuidador__nombre">{profesional.nombre}</h3>
                  <Valoracion valor={profesional.valoracion} opiniones={profesional.opiniones} />
                  <p className="perfil-cuidador__texto">
                    {profesional.descripcion}
                    {profesional.anosExperiencia > 0
                      ? ` Cuenta con ${profesional.anosExperiencia} años de experiencia.`
                      : ''}
                  </p>
                  <span className="perfil-cuidador__verificado">
                    <i className="bi bi-patch-check-fill" aria-hidden="true" />
                    {profesional.verificado
                      ? 'Identidad verificada por Petcare'
                      : 'Perfil en proceso de verificación'}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div id="tarjeta-reserva">
          <TarjetaReserva profesional={profesional} intencion={intencionValida(profesional)} />
        </div>
      </section>
    </>
  );
}

function intencionValida(profesional) {
  const intencion = leer(CLAVES.intencionReserva);
  return intencion?.profesionalId === profesional.id ? intencion : null;
}

export default function ServicioPage() {
  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get('id');
  const profesional = id ? obtenerProfesionalPorId(id) : null;

  useEffect(() => {
    if (profesional) document.title = `${profesional.nombre} · Petcare`;
  }, [profesional]);

  if (!profesional) return <NoEncontrado />;
  return <DetalleProfesional profesional={profesional} />;
}
