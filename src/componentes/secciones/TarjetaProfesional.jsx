import { RUTAS } from '../../../js/config.js';
import { obtenerServicios } from '../../../js/datos/repositorios/servicios.repositorio.js';
import { formatearDistancia, formatearMoneda } from '../../../js/utilidades/formato.js';
import { useFavorito } from '../../hooks/useFavorito.js';
import Valoracion from '../ui/Valoracion.jsx';

function iconoServicio(profesional) {
  const servicio = obtenerServicios().find((item) => item.id === profesional.tipoServicio);
  return servicio?.icono ?? 'bi-briefcase';
}

function Insignias({ profesional }) {
  return (
    <div className="tarjeta-profesional__insignias">
      {profesional.masReservado && <span className="insignia">Más reservada</span>}
      {profesional.verificado && (
        <span className="insignia insignia--clara">
          <i className="bi bi-patch-check-fill" aria-hidden="true" /> Verificado
        </span>
      )}
    </div>
  );
}

export default function TarjetaProfesional({ profesional }) {
  const { favorito, alternar } = useFavorito(profesional.id);
  const urlDetalle = `${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}`;

  return (
    <article className="tarjeta tarjeta-profesional" data-profesional={profesional.id}>
      <div className="tarjeta-profesional__media">
        <img src={profesional.imagen} alt={profesional.nombre} loading="lazy" />
        <Insignias profesional={profesional} />
        <button
          className={`tarjeta-profesional__favorito ${favorito ? 'activo' : ''}`}
          type="button"
          data-favorito={profesional.id}
          aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          aria-pressed={favorito}
          onClick={alternar}
        >
          <i className={`bi ${favorito ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
        </button>
      </div>

      <div className="tarjeta-profesional__cuerpo">
        <p className="tarjeta-profesional__servicio">
          <i className={`bi ${iconoServicio(profesional)}`} aria-hidden="true" />
          {profesional.especialidad}
        </p>
        <h3 className="tarjeta-profesional__nombre">
          <a href={urlDetalle}>{profesional.nombre}</a>
        </h3>
        <p className="tarjeta-profesional__ubicacion">
          {profesional.zona} · {formatearDistancia(profesional.distanciaKm)}
        </p>
        <Valoracion valor={profesional.valoracion} opiniones={profesional.opiniones} />
      </div>

      <div className="tarjeta-profesional__pie">
        <div>
          <span className="precio">{formatearMoneda(profesional.precio)}</span>
          <span className="precio__unidad">/ {profesional.unidadPrecio}</span>
        </div>
        <a className="boton boton--primario boton--sm" href={urlDetalle}>
          Ver perfil
        </a>
      </div>
    </article>
  );
}
