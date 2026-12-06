import { formatearMoneda } from '../../../js/utilidades/formato.js';

function OpcionPildora({ nombre, valor, etiqueta, seleccionado, alCambiar }) {
  return (
    <label className="opcion-pildora">
      <input
        type="radio"
        name={nombre}
        value={valor}
        checked={seleccionado}
        onChange={() => alCambiar(valor)}
      />
      {etiqueta}
    </label>
  );
}

/**
 * Panel de filtros del catálogo. Mantiene los nombres, clases y
 * atributos que usan los estilos y las pruebas de la página.
 */
export default function PanelFiltros({ filtros, alCambiar, alLimpiar }) {
  const precioMax = Number(filtros.precioMax) || 70000;

  function actualizar(cambios) {
    alCambiar({ ...filtros, ...cambios, pagina: 1 });
  }

  return (
    <>
      <div className="panel-filtros__cabecera">
        <h2 className="panel-filtros__titulo">Afina búsqueda</h2>
        <button className="panel-filtros__limpiar" type="button" data-limpiar-filtros onClick={alLimpiar}>
          Limpiar
        </button>
      </div>

      <div className="grupo-filtros">
        <p className="grupo-filtros__titulo">Tu mascota</p>
        <div className="opciones-pildora">
          <OpcionPildora
            nombre="mascota"
            valor="todos"
            etiqueta="Todas"
            seleccionado={filtros.mascota === 'todos'}
            alCambiar={(mascota) => actualizar({ mascota })}
          />
          <OpcionPildora
            nombre="mascota"
            valor="perros"
            etiqueta="Perros"
            seleccionado={filtros.mascota === 'perros'}
            alCambiar={(mascota) => actualizar({ mascota })}
          />
          <OpcionPildora
            nombre="mascota"
            valor="gatos"
            etiqueta="Gatos"
            seleccionado={filtros.mascota === 'gatos'}
            alCambiar={(mascota) => actualizar({ mascota })}
          />
        </div>
      </div>

      <div className="grupo-filtros">
        <p className="grupo-filtros__titulo">Precio máximo por servicio</p>
        <input
          className="rango-precio"
          type="range"
          name="precioMax"
          min="10000"
          max="70000"
          step="5000"
          value={precioMax}
          aria-label="Precio máximo"
          onChange={(evento) => actualizar({ precioMax: Number(evento.target.value) })}
        />
        <div className="rango-precio__valores">
          <span>$ 10.000</span>
          <strong data-precio-valor>{formatearMoneda(precioMax)}</strong>
        </div>
      </div>

      <div className="grupo-filtros">
        <p className="grupo-filtros__titulo">Disponibilidad</p>
        <input
          className="campo__control"
          type="date"
          name="fecha"
          value={filtros.fecha ?? ''}
          aria-label="Fecha de disponibilidad"
          onChange={(evento) => actualizar({ fecha: evento.target.value })}
        />
      </div>

      <div className="grupo-filtros">
        <p className="grupo-filtros__titulo">Lo que más importa</p>
        <label className="casilla">
          <input
            type="checkbox"
            name="valoracionMin"
            checked={Number(filtros.valoracionMin) >= 4}
            onChange={(evento) => actualizar({ valoracionMin: evento.target.checked ? 4 : 0 })}
          />
          <span>4 estrellas o más</span>
        </label>
        <label className="casilla">
          <input
            type="checkbox"
            name="soloVerificados"
            checked={Boolean(filtros.soloVerificados)}
            onChange={(evento) => actualizar({ soloVerificados: evento.target.checked })}
          />
          <span>Solo perfiles verificados</span>
        </label>
        <label className="casilla">
          <input
            type="checkbox"
            name="soloDisponibles"
            checked={Boolean(filtros.soloDisponibles)}
            onChange={(evento) => actualizar({ soloDisponibles: evento.target.checked })}
          />
          <span>Acepta nuevas reservas</span>
        </label>
      </div>
    </>
  );
}
