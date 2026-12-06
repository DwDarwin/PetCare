import { obtenerServicios } from '../../../js/datos/repositorios/servicios.repositorio.js';
import { useBuscador } from '../../hooks/useBuscador.js';
import HuellaIcono from '../ui/HuellaIcono.jsx';

/**
 * Buscador compartido por la portada y el catálogo.
 * Reutiliza el hook `useBuscador` para el estado y la navegación.
 */
export default function Buscador({
  variante = 'inicio',
  valoresIniciales = {},
  alBuscar = null,
  compacto = false,
}) {
  const esInicio = variante === 'inicio';
  const servicios = obtenerServicios();
  const { servicio, setServicio, ubicacion, setUbicacion, enviar } = useBuscador({
    valoresIniciales,
    alBuscar,
  });

  return (
    <form
      className={`buscador ${compacto ? 'buscador--compacto' : ''} ${
        esInicio ? 'buscador--inicio' : 'buscador--listado'
      }`}
      data-buscador
      noValidate
      onSubmit={enviar}
    >
      <div className="buscador__campo">
        <label className="buscador__etiqueta" htmlFor="buscar-servicio">
          {esInicio ? '¿Qué necesita tu mascota?' : 'Servicio'}
        </label>
        <div className="buscador__control-envoltura">
          <HuellaIcono />
          <select
            className={`buscador__control ${servicio ? '' : 'buscador__control--vacio'}`}
            id="buscar-servicio"
            name="servicio"
            value={servicio}
            onChange={(evento) => setServicio(evento.target.value)}
          >
            <option value="">Todos los servicios</option>
            {servicios.map((item) => (
              <option key={item.id} value={item.id}>
                {item.titulo}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="buscador__campo">
        <label className="buscador__etiqueta" htmlFor="buscar-ubicacion">
          {esInicio ? '¿Dónde estás?' : 'Ubicación'}
        </label>
        <div className="buscador__control-envoltura">
          <i className="bi bi-geo-alt" aria-hidden="true" />
          <input
            className="buscador__control"
            id="buscar-ubicacion"
            name="ubicacion"
            type="text"
            value={ubicacion}
            placeholder="Bogotá D.C."
            autoComplete="address-level2"
            onChange={(evento) => setUbicacion(evento.target.value)}
          />
        </div>
      </div>

      {esInicio ? (
        <button className="boton boton--primario" type="submit">
          Buscar cuidado <i className="bi bi-search" aria-hidden="true" />
        </button>
      ) : (
        <div className="buscador__campo buscador__campo--accion">
          <span className="buscador__etiqueta">Tu próximo buen día</span>
          <button className="boton boton--claro buscador__boton" type="submit">
            Buscar profesionales <i className="bi bi-search" aria-hidden="true" />
          </button>
        </div>
      )}
    </form>
  );
}
