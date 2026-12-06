import { RUTAS } from '../../../js/config.js';

export default function TarjetaServicio({ servicio }) {
  return (
    <a
      className="tarjeta-servicio"
      href={`${RUTAS.profesionales}?servicio=${encodeURIComponent(servicio.id)}`}
    >
      <span className="tarjeta-servicio__icono">
        <i className={`bi ${servicio.icono}`} aria-hidden="true" />
      </span>
      <h3 className="tarjeta-servicio__titulo">{servicio.nombre}</h3>
      <p className="tarjeta-servicio__texto">{servicio.resumen ?? servicio.descripcion}</p>
      <i className="bi bi-arrow-up-right tarjeta-servicio__flecha" aria-hidden="true" />
    </a>
  );
}
