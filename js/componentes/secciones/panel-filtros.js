import { escaparHtml, qs } from '../../utilidades/dom.js';
import { formatearMoneda } from '../../utilidades/formato.js';

function opcionPildora(nombre, valor, etiqueta, seleccionado) {
  return `
    <label class="opcion-pildora">
      <input type="radio" name="${nombre}" value="${valor}" ${seleccionado ? 'checked' : ''}>
      ${escaparHtml(etiqueta)}
    </label>
  `;
}

export function renderizarPanelFiltros(contenedor, filtros, alCambiar) {
  if (!contenedor) return;

  const precioMax = Number(filtros.precioMax) || 70000;

  contenedor.innerHTML = `
    <div class="panel-filtros__cabecera">
      <h2 class="panel-filtros__titulo">Afina búsqueda</h2>
      <button class="panel-filtros__limpiar" type="button" data-limpiar-filtros>Limpiar</button>
    </div>

    <div class="grupo-filtros">
      <p class="grupo-filtros__titulo">Tu mascota</p>
      <div class="opciones-pildora">
        ${opcionPildora('mascota', 'todos', 'Todas', filtros.mascota === 'todos')}
        ${opcionPildora('mascota', 'perros', 'Perros', filtros.mascota === 'perros')}
        ${opcionPildora('mascota', 'gatos', 'Gatos', filtros.mascota === 'gatos')}
      </div>
    </div>

    <div class="grupo-filtros">
      <p class="grupo-filtros__titulo">Precio máximo por servicio</p>
      <input
        class="rango-precio"
        type="range"
        name="precioMax"
        min="10000"
        max="70000"
        step="5000"
        value="${precioMax}"
        aria-label="Precio máximo"
      >
      <div class="rango-precio__valores">
        <span>$ 10.000</span>
        <strong data-precio-valor>${escaparHtml(formatearMoneda(precioMax))}</strong>
      </div>
    </div>

    <div class="grupo-filtros">
      <p class="grupo-filtros__titulo">Disponibilidad</p>
      <input
        class="campo__control"
        type="date"
        name="fecha"
        value="${escaparHtml(filtros.fecha ?? '')}"
        aria-label="Fecha de disponibilidad"
      >
    </div>

    <div class="grupo-filtros">
      <p class="grupo-filtros__titulo">Lo que más importa</p>
      <label class="casilla">
        <input type="checkbox" name="valoracionMin" value="4" ${Number(filtros.valoracionMin) >= 4 ? 'checked' : ''}>
        <span>4 estrellas o más</span>
      </label>
      <label class="casilla">
        <input type="checkbox" name="soloVerificados" ${filtros.soloVerificados ? 'checked' : ''}>
        <span>Solo perfiles verificados</span>
      </label>
      <label class="casilla">
        <input type="checkbox" name="soloDisponibles" ${filtros.soloDisponibles ? 'checked' : ''}>
        <span>Acepta nuevas reservas</span>
      </label>
    </div>
  `;

  const leerFiltros = () => {
    const rango = qs('[name="precioMax"]', contenedor);
    const fecha = qs('[name="fecha"]', contenedor);
    const valoracion = qs('[name="valoracionMin"]', contenedor);
    const verificados = qs('[name="soloVerificados"]', contenedor);
    const disponibles = qs('[name="soloDisponibles"]', contenedor);
    const mascota = qs('[name="mascota"]:checked', contenedor);

    return {
      ...filtros,
      mascota: mascota?.value ?? 'todos',
      precioMax: Number(rango?.value ?? 70000),
      fecha: fecha?.value ?? '',
      valoracionMin: valoracion?.checked ? 4 : 0,
      soloVerificados: Boolean(verificados?.checked),
      soloDisponibles: Boolean(disponibles?.checked),
    };
  };

  const notificar = () => {
    alCambiar(leerFiltros());
  };

  contenedor.querySelectorAll('input').forEach((control) => {
    control.addEventListener('change', notificar);
  });

  const rango = qs('[name="precioMax"]', contenedor);
  rango?.addEventListener('input', () => {
    const valor = qs('[data-precio-valor]', contenedor);
    if (valor) valor.textContent = formatearMoneda(rango.value);
  });

  qs('[data-limpiar-filtros]', contenedor)?.addEventListener('click', () => {
    alCambiar({
      ...filtros,
      categoria: 'todos',
      mascota: 'todos',
      precioMax: 70000,
      fecha: '',
      valoracionMin: 0,
      soloVerificados: false,
      soloDisponibles: false,
      texto: '',
      pagina: 1,
    });
  });
}
