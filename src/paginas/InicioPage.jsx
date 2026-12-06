import { RUTAS } from '../../js/config.js';
import { obtenerProfesionales } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { obtenerServicios } from '../../js/datos/repositorios/servicios.repositorio.js';
import Buscador from '../componentes/secciones/Buscador.jsx';
import TarjetaProfesional from '../componentes/secciones/TarjetaProfesional.jsx';
import TarjetaServicio from '../componentes/secciones/TarjetaServicio.jsx';
import Testimonio from '../componentes/secciones/Testimonio.jsx';
import { useEstado } from '../hooks/useEstado.js';

const PREGUNTAS = [
  {
    id: 'pregunta-1',
    pregunta: '¿Cómo se verifican los profesionales?',
    respuesta:
      'Revisamos su identidad, experiencia y documentación. En los servicios sanitarios también validamos su colegiación. Las opiniones de otras familias completan la confianza.',
  },
  {
    id: 'pregunta-2',
    pregunta: '¿Puedo conocer a la persona antes de reservar?',
    respuesta:
      'Sí. Puedes enviarle un mensaje desde su perfil y acordar un primer encuentro para comprobar que tu mascota se siente cómoda.',
  },
  {
    id: 'pregunta-3',
    pregunta: '¿Qué pasa si necesito cancelar?',
    respuesta:
      'Cada perfil muestra su política de cancelación antes de pagar. En tus reservas puedes consultar los plazos y gestionar cualquier cambio.',
  },
  {
    id: 'pregunta-4',
    pregunta: '¿Hay cuidado para perros y gatos?',
    respuesta:
      'Sí. Encontrarás profesionales para perros y gatos. Utiliza el filtro de mascota para ver quién puede atender a tu compañero.',
  },
];

export default function InicioPage() {
  const estado = useEstado();
  const servicios = obtenerServicios();
  const profesionales = obtenerProfesionales().slice(0, 3);
  const resenas = estado.resenas ?? [];

  return (
    <main id="contenido">
      <section className="inicio-heroe">
        <div className="contenedor inicio-heroe__rejilla">
          <div className="inicio-heroe__contenido">
            <p className="etiqueta-seccion">Su bienestar, tu tranquilidad</p>
            <h1 className="inicio-heroe__titulo">
              Ellos son familia.
              <br />
              Su cuidado, también.
            </h1>
            <p className="inicio-heroe__texto">
              Encuentra personas que cuiden de tu mascota con el mismo cariño que tú. Cerca de
              casa, con confianza y sin complicaciones.
            </p>
            <div className="inicio-heroe__acciones">
              <a className="boton boton--primario" href={RUTAS.profesionales}>
                Encontrar cuidado <i className="bi bi-arrow-right" aria-hidden="true" />
              </a>
              <a className="boton boton--contorno" href={`${RUTAS.acceso}?rol=profesional`}>
                Soy profesional
              </a>
            </div>
          </div>
          <div className="inicio-heroe__media">
            <img
              src="/assets/img/heroes/inicio.svg"
              alt="Cuidadora acariciando a un perro en un parque"
              width="1600"
              height="1200"
            />
          </div>
        </div>
        <div className="contenedor">
          <div id="buscador-inicio">
            <Buscador variante="inicio" />
          </div>
        </div>
      </section>

      <section className="cifras" aria-label="Cifras de Petcare">
        <div className="contenedor cifras__rejilla">
          <div className="cifra">
            <strong>2.400+</strong>
            <span>Familias felices</span>
          </div>
          <div className="cifra">
            <strong>320+</strong>
            <span>Profesionales verificados</span>
          </div>
          <div className="cifra">
            <strong>4,9 / 5</strong>
            <span>Valoración de la comunidad</span>
          </div>
        </div>
      </section>

      <section className="seccion seccion--clara" id="servicios">
        <div className="contenedor">
          <div className="seccion__cabecera">
            <p className="etiqueta-seccion">Un mundo de cuidados</p>
            <h2 className="titulo-seccion">Lo que necesita, cuando lo necesita.</h2>
            <p className="subtitulo-seccion">
              Del paseo de cada día a sus vacaciones. Aquí empieza su próximo buen día.
            </p>
          </div>
          <div className="rejilla-servicios" id="rejilla-servicios">
            {servicios.map((servicio) => (
              <TarjetaServicio key={servicio.id} servicio={servicio} />
            ))}
          </div>
        </div>
      </section>

      <section className="seccion seccion--azul">
        <div className="contenedor">
          <div className="seccion__cabecera">
            <p className="etiqueta-seccion">Menos vueltas, más tranquilidad</p>
            <h2 className="titulo-seccion">El cuidado perfecto, en tres pasos.</h2>
          </div>
          <div className="pasos__rejilla">
            <article className="paso">
              <span className="paso__numero">01.</span>
              <h3 className="paso__titulo">Cuéntanos qué necesita</h3>
              <p className="paso__texto">
                Elige un servicio y encuentra profesionales cerca de ti. Filtra por experiencia,
                precio y disponibilidad.
              </p>
            </article>
            <article className="paso">
              <span className="paso__numero">02.</span>
              <h3 className="paso__titulo">Conoce a su persona</h3>
              <p className="paso__texto">
                Lee opiniones reales, descubre su experiencia y resuelve tus dudas antes de
                reservar.
              </p>
            </article>
            <article className="paso">
              <span className="paso__numero">03.</span>
              <h3 className="paso__titulo">Reserva y respira</h3>
              <p className="paso__texto">
                Confirma tu reserva con pago seguro. Recibe novedades y disfruta de saber que está
                bien.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="seccion seccion--clara seccion-destacados">
        <div className="contenedor">
          <div className="seccion__cabecera">
            <p className="etiqueta-seccion">Personas que marcan la diferencia</p>
            <h2 className="titulo-seccion">Su próxima persona favorita.</h2>
            <p className="subtitulo-seccion">
              Conoce a algunos de los profesionales mejor valorados de Bogotá.
            </p>
          </div>
          <div className="rejilla-destacados" id="rejilla-destacados">
            {profesionales.map((profesional) => (
              <TarjetaProfesional key={profesional.id} profesional={profesional} />
            ))}
          </div>
          <div className="destacados__acciones">
            <a className="boton boton--primario" href={RUTAS.profesionales}>
              Ver todos los profesionales <i className="bi bi-arrow-right" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="seccion seccion--verde">
        <div className="contenedor">
          <div className="garantia__contenido">
            <p className="etiqueta-seccion">Confianza en cada huella</p>
            <h2 className="titulo-seccion">No lo dejas con cualquiera. Nosotros tampoco.</h2>
            <p className="subtitulo-seccion">
              Cuidar es una gran responsabilidad. Por eso, cada detalle está pensado para que te
              sientas acompañado desde el primer día.
            </p>
            <ul className="garantia__lista">
              <li className="garantia__item">
                <i className="bi bi-check-circle" aria-hidden="true" />
                <span>Identidad y experiencia profesional verificadas.</span>
              </li>
              <li className="garantia__item">
                <i className="bi bi-check-circle" aria-hidden="true" />
                <span>Opiniones reales de familias como la tuya.</span>
              </li>
              <li className="garantia__item">
                <i className="bi bi-check-circle" aria-hidden="true" />
                <span>Pagos protegidos y precios transparentes.</span>
              </li>
              <li className="garantia__item">
                <i className="bi bi-check-circle" aria-hidden="true" />
                <span>Un equipo humano para ayudarte cuando lo necesites.</span>
              </li>
            </ul>
            <a className="boton boton--contorno" href={RUTAS.profesionales}>
              Conoce nuestra garantía
            </a>
          </div>
        </div>
      </section>

      <section className="seccion seccion--clara" id="historias">
        <div className="contenedor">
          <div className="seccion__cabecera">
            <p className="etiqueta-seccion">Ellos ya son parte</p>
            <h2 className="titulo-seccion">Pequeñas historias. Grandes vínculos.</h2>
          </div>
          <div className="rejilla-testimonios" id="rejilla-testimonios">
            {resenas.map((resena) => (
              <Testimonio key={resena.id} resena={resena} />
            ))}
          </div>
        </div>
      </section>

      <section className="seccion seccion--azul cta-profesionales">
        <div className="contenedor cta-profesionales__rejilla">
          <div>
            <p className="etiqueta-seccion">Para quienes cuidan con vocación</p>
            <h2 className="cta-profesionales__titulo">Tu talento merece llegar a más familias.</h2>
            <p className="cta-profesionales__texto">
              Haz crecer tu negocio con un perfil profesional, reservas en un solo lugar y una
              comunidad que valora lo que haces.
            </p>
          </div>
          <div className="cta-profesionales__lateral">
            <ul className="cta-profesionales__beneficios">
              <li>
                <i className="bi bi-check-circle" aria-hidden="true" /> Publica tu perfil sin coste
                de alta
              </li>
              <li>
                <i className="bi bi-check-circle" aria-hidden="true" /> Gestiona tu agenda a tu
                manera
              </li>
              <li>
                <i className="bi bi-check-circle" aria-hidden="true" /> Cobra de forma segura y
                transparente
              </li>
            </ul>
            <a className="boton boton--claro" href={`${RUTAS.acceso}?rol=profesional`}>
              Quiero ser profesional <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </a>
            <p className="cta-profesionales__nota">Tú cuidas. Nosotros te ayudamos a crecer.</p>
          </div>
        </div>
      </section>

      <section className="seccion seccion--clara" id="preguntas">
        <div className="contenedor preguntas__rejilla">
          <div>
            <p className="etiqueta-seccion">Estamos para ayudarte</p>
            <h2 className="titulo-seccion">Las dudas también merecen cuidado.</h2>
            <p className="subtitulo-seccion">
              Todo lo que necesitas saber antes de dar el primer paso.
            </p>
            <a className="boton boton--primario mt-3" href="mailto:hola@petcare.com">
              Visitar el centro de ayuda
            </a>
          </div>

          <div className="accordion" id="acordeon-preguntas">
            {PREGUNTAS.map((item, indice) => {
              const abierta = indice === 0;
              return (
                <div className="accordion-item" key={item.id}>
                  <h3 className="accordion-header">
                    <button
                      className={`accordion-button ${abierta ? '' : 'collapsed'}`}
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${item.id}`}
                      aria-expanded={abierta}
                      aria-controls={item.id}
                    >
                      {item.pregunta}
                    </button>
                  </h3>
                  <div
                    id={item.id}
                    className={`accordion-collapse collapse ${abierta ? 'show' : ''}`}
                    data-bs-parent="#acordeon-preguntas"
                  >
                    <div className="accordion-body">{item.respuesta}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cta-final">
        <div className="contenedor">
          <img
            className="cta-final__isotipo"
            src="/assets/img/marca/isotipo-petcare.svg"
            alt=""
            width="56"
            height="56"
          />
          <h2 className="cta-final__titulo">Un buen cuidado lo cambia todo.</h2>
          <p className="cta-final__texto">
            Encuentra a esa persona que hará su día un poquito mejor.
          </p>
          <a className="boton boton--primario" href={RUTAS.profesionales}>
            Encontrar su cuidado ideal <i className="bi bi-arrow-right" aria-hidden="true" />
          </a>
          <p className="texto-suave texto-pequeno mt-3">Sin compromiso. Con mucho cariño.</p>
        </div>
      </section>
    </main>
  );
}
