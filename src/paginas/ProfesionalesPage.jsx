import { useEffect, useState } from 'react';
import { PAGINACION, RUTAS } from '../../js/config.js';
import { obtenerProfesionales } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { obtenerServicios } from '../../js/datos/repositorios/servicios.repositorio.js';
import { filtrarProfesionales, ordenarProfesionales, paginar } from '../../js/dominio/servicios/filtros.js';
import { formatearMoneda } from '../../js/utilidades/formato.js';
import Buscador from '../componentes/secciones/Buscador.jsx';
import PanelFiltros from '../componentes/secciones/PanelFiltros.jsx';
import TarjetaProfesional from '../componentes/secciones/TarjetaProfesional.jsx';

const FILTROS_INICIALES = {
  texto: '',
  categoria: 'todos',
  mascota: 'todos',
  precioMax: 70000,
  fecha: '',
  valoracionMin: 0,
  soloVerificados: false,
  soloDisponibles: false,
  pagina: 1,
};

function filtrosDesdeUrl(servicios) {
  const parametros = new URLSearchParams(window.location.search);
  const idsServicios = new Set(servicios.map((servicio) => servicio.id));

  return {
    ...FILTROS_INICIALES,
    texto: parametros.get('ubicacion') ?? '',
    categoria: idsServicios.has(parametros.get('servicio')) ? parametros.get('servicio') : 'todos',
    fecha: parametros.get('fecha') ?? '',
  };
}

export default function ProfesionalesPage() {
  const servicios = obtenerServicios();
  const [filtros, setFiltros] = useState(() => filtrosDesdeUrl(servicios));
  const [versionBuscador, setVersionBuscador] = useState(0);

  useEffect(() => {
    const nuevos = new URLSearchParams();
    if (filtros.categoria !== 'todos') nuevos.set('servicio', filtros.categoria);
    if (filtros.texto) nuevos.set('ubicacion', filtros.texto);
    if (filtros.fecha) nuevos.set('fecha', filtros.fecha);
    if (filtros.pagina > 1) nuevos.set('pagina', String(filtros.pagina));

    const consulta = nuevos.toString();
    window.history.replaceState({}, '', `${RUTAS.profesionales}${consulta ? `?${consulta}` : ''}`);
  }, [filtros]);

  let lista = filtrarProfesionales(obtenerProfesionales(), filtros);
  if (filtros.soloDisponibles) {
    lista = lista.filter((profesional) => profesional.diasDisponibles.length > 0);
  }
  lista = ordenarProfesionales(lista);

  const resultado = paginar(lista, filtros.pagina, PAGINACION.porPagina);
  const precioMinimo = resultado.elementos.length > 0
    ? Math.min(...resultado.elementos.map((profesional) => profesional.precio))
    : 0;
  const textoPrecio = resultado.elementos.length > 0 && precioMinimo > 0
    ? ` · Desde ${formatearMoneda(precioMinimo)}`
    : '';

  const categorias = [
    { id: 'todos', nombre: 'Todos' },
    ...servicios.map((servicio) => ({ id: servicio.id, nombre: servicio.nombre })),
  ];

  function cambiarFiltros(nuevos) {
    setFiltros((actuales) => ({ ...actuales, ...nuevos, pagina: 1 }));
  }

  function limpiarFiltros() {
    setFiltros({ ...FILTROS_INICIALES });
    setVersionBuscador((version) => version + 1);
  }

  function cambiarCategoria(categoria) {
    setFiltros((actuales) => ({ ...actuales, categoria, pagina: 1 }));
    setVersionBuscador((version) => version + 1);
  }

  function buscar({ servicio, ubicacion, fecha }) {
    setFiltros((actuales) => ({
      ...actuales,
      categoria: servicio || 'todos',
      texto: ubicacion,
      fecha: fecha || actuales.fecha,
      pagina: 1,
    }));
  }

  function cambiarPagina(pagina) {
    setFiltros((actuales) => ({ ...actuales, pagina }));
    window.requestAnimationFrame?.(() => {
      document.getElementById('rejilla-resultados')?.scrollIntoView?.({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  return (
    <>
      <section className="listado-heroe">
        <div className="contenedor">
          <ul className="migas-pan">
            <li><a href={RUTAS.inicio}>Inicio</a></li>
            <li>Servicios en Bogotá</li>
          </ul>
          <p className="heroe__etiqueta">Cerca de ti, cerca de ellos</p>
          <h1 className="listado-heroe__titulo">El cuidado ideal está más cerca.</h1>
          <p className="listado-heroe__texto">Personas de confianza para cada etapa de su vida.</p>
          <div id="buscador-listado">
            <Buscador
              key={versionBuscador}
              variante="listado"
              valoresIniciales={{
                servicio: filtros.categoria === 'todos' ? '' : filtros.categoria,
                ubicacion: filtros.texto,
                fecha: filtros.fecha,
              }}
              alBuscar={buscar}
            />
          </div>
        </div>
      </section>

      <section className="listado-contenido">
        <div className="contenedor">
          <div className="categorias" id="categorias-listado" aria-label="Filtrar por tipo de servicio">
            {categorias.map((categoria) => (
              <button
                key={categoria.id}
                className={`categoria ${filtros.categoria === categoria.id ? 'activo' : ''}`}
                type="button"
                data-categoria={categoria.id}
                onClick={() => cambiarCategoria(categoria.id)}
              >
                {categoria.nombre}
              </button>
            ))}
          </div>

          <div className="listado-layout">
            <aside className="tarjeta panel-filtros" id="panel-filtros" aria-label="Filtros de búsqueda">
              <PanelFiltros filtros={filtros} alCambiar={cambiarFiltros} alLimpiar={limpiarFiltros} />
            </aside>

            <div>
              <div className="resumen-resultados" id="resumen-resultados">
                <div>
                  <h2 className="resumen-resultados__titulo">
                    {resultado.total} {resultado.total === 1 ? 'profesional' : 'profesionales'} en Bogotá D.C.
                  </h2>
                  <p className="resumen-resultados__detalle">Profesionales verificados{textoPrecio}</p>
                </div>
                <p className="resumen-resultados__detalle">
                  Mostrando {resultado.inicio}–{resultado.fin} de {resultado.total}
                </p>
              </div>

              <div className="rejilla-resultados" id="rejilla-resultados">
                {resultado.elementos.length > 0 ? (
                  resultado.elementos.map((profesional) => (
                    <TarjetaProfesional key={profesional.id} profesional={profesional} />
                  ))
                ) : (
                  <div className="estado-vacio" style={{ gridColumn: '1 / -1' }}>
                    <i className="bi bi-search" aria-hidden="true" />
                    <p>No encontramos profesionales con esos filtros.</p>
                    <button className="boton boton--contorno boton--sm" type="button" data-vaciar onClick={limpiarFiltros}>
                      Limpiar filtros
                    </button>
                  </div>
                )}
              </div>

              <div className="paginacion" id="paginacion-resultados" aria-label="Paginación de resultados">
                <button
                  className="paginacion__enlace"
                  type="button"
                  data-pagina={resultado.paginaActual - 1}
                  disabled={resultado.paginaActual === 1}
                  aria-label="Página anterior"
                  onClick={() => cambiarPagina(resultado.paginaActual - 1)}
                >
                  <i className="bi bi-chevron-left" aria-hidden="true" />
                </button>

                {Array.from({ length: resultado.totalPaginas }, (_, indice) => indice + 1).map((pagina) => (
                  <button
                    key={pagina}
                    className={`paginacion__enlace ${pagina === resultado.paginaActual ? 'activo' : ''}`}
                    type="button"
                    data-pagina={pagina}
                    aria-label={`Página ${pagina}`}
                    onClick={() => cambiarPagina(pagina)}
                  >
                    {pagina}
                  </button>
                ))}

                <button
                  className="paginacion__enlace"
                  type="button"
                  data-pagina={resultado.paginaActual + 1}
                  disabled={resultado.paginaActual === resultado.totalPaginas}
                  aria-label="Página siguiente"
                  onClick={() => cambiarPagina(resultado.paginaActual + 1)}
                >
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="banner-ayuda">
            <div>
              <h2 className="banner-ayuda__titulo">¿No sabes por dónde empezar?</h2>
              <p className="banner-ayuda__texto">
                Cuéntanos cómo es tu mascota. Nuestro equipo te ayudará a encontrar a su persona ideal.
              </p>
            </div>
            <a className="boton boton--claro" href="mailto:hola@petcare.com">
              Hablar con Petcare <i className="bi bi-chat-dots" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
