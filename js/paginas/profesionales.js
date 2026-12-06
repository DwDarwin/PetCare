import { PAGINACION, RUTAS } from '../config.js';
import { obtenerProfesionales } from '../datos/repositorios/profesionales.repositorio.js';
import { obtenerServicios } from '../datos/repositorios/servicios.repositorio.js';
import { filtrarProfesionales, ordenarProfesionales, paginar } from '../dominio/servicios/filtros.js';
import { usuarioActual } from '../nucleo/sesion.js';
import { escaparHtml, qs } from '../utilidades/dom.js';
import { formatearMoneda } from '../utilidades/formato.js';
import { renderizarBuscador } from '../componentes/secciones/buscador.js';
import { renderizarPanelFiltros } from '../componentes/secciones/panel-filtros.js';
import {
  inicializarFavoritos,
  renderizarTarjetasProfesionales,
} from '../componentes/secciones/tarjeta-profesional.js';

const parametros = new URLSearchParams(window.location.search);
const servicios = obtenerServicios();
const idsServicios = new Set(servicios.map((servicio) => servicio.id));

const filtros = {
  texto: parametros.get('ubicacion') ?? '',
  categoria: idsServicios.has(parametros.get('servicio')) ? parametros.get('servicio') : 'todos',
  mascota: 'todos',
  precioMax: 70000,
  fecha: parametros.get('fecha') ?? '',
  valoracionMin: 0,
  soloVerificados: false,
  soloDisponibles: false,
  pagina: 1,
};

const contenedorCategorias = qs('#categorias-listado');
const contenedorFiltros = qs('#panel-filtros');
const contenedorResultados = qs('#rejilla-resultados');
const contenedorResumen = qs('#resumen-resultados');
const contenedorPaginacion = qs('#paginacion-resultados');

function renderizarCategorias() {
  if (!contenedorCategorias) return;

  const categorias = [
    { id: 'todos', nombre: 'Todos' },
    ...servicios.map((servicio) => ({ id: servicio.id, nombre: servicio.nombre })),
  ];

  contenedorCategorias.innerHTML = categorias
    .map(
      (categoria) => `
        <button
          class="categoria ${filtros.categoria === categoria.id ? 'activo' : ''}"
          type="button"
          data-categoria="${escaparHtml(categoria.id)}"
        >
          ${escaparHtml(categoria.nombre)}
        </button>
      `,
    )
    .join('');

  contenedorCategorias.querySelectorAll('[data-categoria]').forEach((boton) => {
    boton.addEventListener('click', () => {
      filtros.categoria = boton.dataset.categoria;
      filtros.pagina = 1;
      renderizarCategorias();
      actualizar();
    });
  });
}

function renderizarResumen(resultado) {
  if (!contenedorResumen) return;

  const precioMinimo = resultado.elementos.length > 0
    ? Math.min(...resultado.elementos.map((profesional) => profesional.precio))
    : 0;
  const textoPrecio = resultado.elementos.length > 0 && precioMinimo > 0
    ? ` · Desde ${formatearMoneda(precioMinimo)}`
    : '';

  contenedorResumen.innerHTML = `
    <div>
      <h2 class="resumen-resultados__titulo">${resultado.total} ${resultado.total === 1 ? 'profesional' : 'profesionales'} en Bogotá D.C.</h2>
      <p class="resumen-resultados__detalle">Profesionales verificados${escaparHtml(textoPrecio)}</p>
    </div>
    <p class="resumen-resultados__detalle">Mostrando ${resultado.inicio}–${resultado.fin} de ${resultado.total}</p>
  `;
}

function renderizarPaginacion(resultado) {
  if (!contenedorPaginacion) return;

  const botones = [];
  botones.push(`
    <button class="paginacion__enlace" type="button" data-pagina="${resultado.paginaActual - 1}" ${resultado.paginaActual === 1 ? 'disabled' : ''} aria-label="Página anterior">
      <i class="bi bi-chevron-left" aria-hidden="true"></i>
    </button>
  `);

  for (let pagina = 1; pagina <= resultado.totalPaginas; pagina += 1) {
    botones.push(`
      <button class="paginacion__enlace ${pagina === resultado.paginaActual ? 'activo' : ''}" type="button" data-pagina="${pagina}" aria-label="Página ${pagina}">
        ${pagina}
      </button>
    `);
  }

  botones.push(`
    <button class="paginacion__enlace" type="button" data-pagina="${resultado.paginaActual + 1}" ${resultado.paginaActual === resultado.totalPaginas ? 'disabled' : ''} aria-label="Página siguiente">
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
    </button>
  `);

  contenedorPaginacion.innerHTML = botones.join('');
  contenedorPaginacion.querySelectorAll('[data-pagina]').forEach((boton) => {
    boton.addEventListener('click', () => {
      filtros.pagina = Number(boton.dataset.pagina);
      actualizar();
      contenedorResultados?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function actualizarUrl() {
  const nuevos = new URLSearchParams();
  if (filtros.categoria !== 'todos') nuevos.set('servicio', filtros.categoria);
  if (filtros.texto) nuevos.set('ubicacion', filtros.texto);
  if (filtros.fecha) nuevos.set('fecha', filtros.fecha);
  if (filtros.pagina > 1) nuevos.set('pagina', String(filtros.pagina));

  const consulta = nuevos.toString();
  window.history.replaceState({}, '', `${RUTAS.profesionales}${consulta ? `?${consulta}` : ''}`);
}

function actualizar() {
  const usuario = usuarioActual();
  let lista = filtrarProfesionales(obtenerProfesionales(), filtros);

  if (filtros.soloDisponibles) {
    lista = lista.filter((profesional) => profesional.diasDisponibles.length > 0);
  }

  lista = ordenarProfesionales(lista);
  const resultado = paginar(lista, filtros.pagina, PAGINACION.porPagina);
  filtros.pagina = resultado.paginaActual;

  if (contenedorResultados) {
    contenedorResultados.innerHTML =
      resultado.elementos.length > 0
        ? renderizarTarjetasProfesionales(resultado.elementos, {
            usuarioId: usuario?.rol === 'familia' ? usuario.id : null,
          })
        : `
          <div class="estado-vacio" style="grid-column: 1 / -1;">
            <i class="bi bi-search" aria-hidden="true"></i>
            <p>No encontramos profesionales con esos filtros.</p>
            <button class="boton boton--contorno boton--sm" type="button" data-vaciar>Limpiar filtros</button>
          </div>
        `;
  }

  renderizarResumen(resultado);
  renderizarPaginacion(resultado);
  actualizarUrl();

  contenedorResultados?.querySelector('[data-vaciar]')?.addEventListener('click', () => {
    Object.assign(filtros, {
      texto: '',
      categoria: 'todos',
      mascota: 'todos',
      precioMax: 70000,
      fecha: '',
      valoracionMin: 0,
      soloVerificados: false,
      soloDisponibles: false,
      pagina: 1,
    });
    renderizarCategorias();
    renderizarPanelFiltros(contenedorFiltros, filtros, alCambiarFiltros);
    actualizar();
  });
}

function alCambiarFiltros(nuevos) {
  Object.assign(filtros, nuevos, { pagina: 1 });
  renderizarCategorias();
  renderizarPanelFiltros(contenedorFiltros, filtros, alCambiarFiltros);
  actualizar();
}

renderizarBuscador(qs('#buscador-listado'), {
  valoresIniciales: {
    servicio: filtros.categoria === 'todos' ? '' : filtros.categoria,
    ubicacion: filtros.texto,
    fecha: filtros.fecha,
  },
  alBuscar: (datos) => {
    filtros.categoria = datos.servicio || 'todos';
    filtros.texto = datos.ubicacion;
    if (datos.fecha) filtros.fecha = datos.fecha;
    filtros.pagina = 1;
    renderizarCategorias();
    renderizarPanelFiltros(contenedorFiltros, filtros, alCambiarFiltros);
    actualizar();
  },
});

renderizarCategorias();
renderizarPanelFiltros(contenedorFiltros, filtros, alCambiarFiltros);
inicializarFavoritos();
actualizar();
