import { useEffect, useState } from 'react';
import { RUTAS } from '../../js/config.js';
import { obtenerFavoritosDeUsuario } from '../../js/datos/repositorios/favoritos.repositorio.js';
import { obtenerMascotaPorId, obtenerMascotasDeFamilia } from '../../js/datos/repositorios/mascotas.repositorio.js';
import {
  contarMensajesNuevos,
  marcarMensajeLeido,
  obtenerMensajesDeUsuario,
} from '../../js/datos/repositorios/mensajes.repositorio.js';
import { obtenerProfesionalPorId } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { obtenerReservasDeFamilia } from '../../js/datos/repositorios/reservas.repositorio.js';
import { etiquetaEstado } from '../../js/dominio/servicios/reservas.js';
import { actualizarUsuario, requiereRol } from '../../js/nucleo/sesion.js';
import { formatearFecha, formatearFechaLarga, hoyISO } from '../../js/utilidades/fechas.js';
import { formatearMoneda } from '../../js/utilidades/formato.js';
import { mostrarNotificacion } from '../../js/componentes/ui/notificacion.js';
import { useSesion } from '../hooks/useSesion.js';
import TarjetaProfesional from '../componentes/secciones/TarjetaProfesional.jsx';

const PESTANAS = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'reservas', texto: 'Mis reservas' },
  { id: 'mascotas', texto: 'Mis mascotas' },
  { id: 'mensajes', texto: 'Mensajes' },
  { id: 'favoritos', texto: 'Favoritos' },
  { id: 'cuenta', texto: 'Mi cuenta' },
];

function pestanaDesdeHash() {
  const actual = window.location.hash.replace('#', '') || 'resumen';
  return PESTANAS.some((pestana) => pestana.id === actual) ? actual : 'resumen';
}

function TablaReservas({ reservas, mostrarNota = true }) {
  if (reservas.length === 0) {
    return (
      <div className="estado-vacio">
        <i className="bi bi-calendar2-heart" aria-hidden="true" />
        <p>Todavía no tienes reservas.</p>
        <a className="boton boton--primario boton--sm" href={RUTAS.profesionales}>Encontrar cuidado</a>
      </div>
    );
  }

  return (
    <>
      <div className="tabla-responsiva">
        <table className="tabla-datos">
          <thead>
            <tr>
              <th>Mascota / servicio</th>
              <th>Profesional</th>
              <th>Fecha</th>
              <th>Total / estado</th>
            </tr>
          </thead>
          <tbody>
            {reservas.map((reserva) => {
              const mascota = obtenerMascotaPorId(reserva.mascotaId);
              const profesional = obtenerProfesionalPorId(reserva.profesionalId);
              const estado = etiquetaEstado(reserva.estado);

              return (
                <tr key={reserva.id}>
                  <td>
                    <strong>{mascota?.nombre ?? 'Mascota'}</strong>
                    <span className="texto-suave"> · {profesional?.especialidad ?? 'Servicio'}</span>
                  </td>
                  <td>{profesional?.nombre ?? 'Por asignar'}</td>
                  <td>{formatearFecha(reserva.fecha)} · {reserva.hora}</td>
                  <td>
                    <span className="d-block">{formatearMoneda(reserva.precio)}</span>
                    <span className={`etiqueta ${estado.clase}`}>{estado.texto}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {mostrarNota && (
        <p className="tabla-datos__nota">
          Puedes consultar los detalles o cambiar una reserva desde “Mis reservas”.
        </p>
      )}
    </>
  );
}

function ListaMascotas({ mascotas }) {
  if (mascotas.length === 0) {
    return <p className="texto-suave mb-0">Aún no has registrado mascotas.</p>;
  }

  return (
    <div className="lista-mascotas">
      {mascotas.map((mascota) => (
        <div className="mascota-item" key={mascota.id}>
          <img className="mascota-item__imagen" src={mascota.imagen} alt={mascota.nombre} />
          <div>
            <span className="mascota-item__nombre">{mascota.nombre}</span>
            <span className="mascota-item__detalle">
              {mascota.raza} · {mascota.edad} · {mascota.peso}
            </span>
            <span className="mascota-item__detalle">{mascota.detalle}</span>
          </div>
          <i className="bi bi-chevron-right mascota-item__flecha" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

function ListaMensajes({ mensajes, alMarcarLeido }) {
  if (mensajes.length === 0) {
    return <p className="texto-suave mb-0">No tienes mensajes por ahora.</p>;
  }

  return mensajes.map((mensaje) => (
    <div
      className={`mensaje-item ${mensaje.leido ? '' : 'mensaje-item--nuevo'}`}
      key={mensaje.id}
    >
      <span className="avatar avatar--sm">{mensaje.remitenteIniciales}</span>
      <div className="mensaje-item__contenido">
        <div className="mensaje-item__cabecera">
          <p className="mensaje-item__nombre">{mensaje.remitenteNombre}</p>
          <span className="mensaje-item__hora">{mensaje.hora}</span>
        </div>
        <p className="mensaje-item__texto">{mensaje.texto}</p>
        {!mensaje.leido && (
          <button
            className="enlace-pequeno mt-1"
            type="button"
            data-mensaje-leido={mensaje.id}
            onClick={() => alMarcarLeido(mensaje.id)}
          >
            Marcar como leído
          </button>
        )}
      </div>
      {!mensaje.leido && <span className="mensaje-item__punto" aria-label="Mensaje nuevo" />}
    </div>
  ));
}

function ListaFavoritos({ favoritos }) {
  const profesionales = favoritos
    .map((favorito) => obtenerProfesionalPorId(favorito.profesionalId))
    .filter(Boolean);

  if (profesionales.length === 0) {
    return <p className="texto-suave mb-0">Aún no tienes favoritos. Guarda los perfiles que más te gusten.</p>;
  }

  return (
    <div className="row g-3">
      {profesionales.map((profesional) => (
        <div className="col-md-6" key={profesional.id}>
          <div className="favorito-item">
            <div>
              <a
                className="favorito-item__nombre"
                href={`${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}`}
              >
                {profesional.nombre}
              </a>
              <span className="favorito-item__detalle">
                {profesional.especialidad} · {formatearMoneda(profesional.precio)}
              </span>
            </div>
            <i className="bi bi-heart-fill texto-suave" aria-hidden="true" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FormularioCuenta({ usuario }) {
  const [datos, setDatos] = useState({
    nombre: usuario.nombre,
    telefono: usuario.telefono ?? '',
    ciudad: usuario.ciudad ?? '',
  });
  const [error, setError] = useState('');

  function guardar(evento) {
    evento.preventDefault();

    if (!datos.nombre.trim()) {
      setError('El nombre es obligatorio.');
      return;
    }

    actualizarUsuario(usuario.id, {
      nombre: datos.nombre.trim(),
      telefono: datos.telefono.trim(),
      ciudad: datos.ciudad.trim(),
    });
    mostrarNotificacion('Datos actualizados correctamente.', 'exito');
    window.setTimeout(() => window.location.reload(), 600);
  }

  return (
    <article className="tarjeta">
      <div className="tarjeta__cuerpo">
        <h2 className="tarjeta__titulo mb-3">Mi cuenta</h2>
        <form className="formulario-cuenta" id="formulario-cuenta" noValidate onSubmit={guardar}>
          <div className="grupo-campos">
            <div className={`campo ${error ? 'campo--error' : ''}`}>
              <label className="campo__etiqueta" htmlFor="cuenta-nombre">Nombre y apellidos</label>
              <input
                className="campo__control"
                id="cuenta-nombre"
                name="nombre"
                type="text"
                value={datos.nombre}
                required
                onChange={(evento) => setDatos((actual) => ({ ...actual, nombre: evento.target.value }))}
              />
              <p className="campo__error" data-error>{error}</p>
            </div>
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="cuenta-correo">Correo electrónico</label>
              <input
                className="campo__control"
                id="cuenta-correo"
                type="email"
                value={usuario.correo}
                readOnly
              />
            </div>
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="cuenta-telefono">Teléfono</label>
              <input
                className="campo__control"
                id="cuenta-telefono"
                name="telefono"
                type="tel"
                value={datos.telefono}
                onChange={(evento) => setDatos((actual) => ({ ...actual, telefono: evento.target.value }))}
              />
            </div>
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="cuenta-ciudad">Ciudad</label>
              <input
                className="campo__control"
                id="cuenta-ciudad"
                name="ciudad"
                type="text"
                value={datos.ciudad}
                onChange={(evento) => setDatos((actual) => ({ ...actual, ciudad: evento.target.value }))}
              />
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button className="boton boton--primario" type="submit">Guardar cambios</button>
            <a className="boton boton--contorno" href={RUTAS.profesionales}>Reservar un cuidado</a>
          </div>
        </form>
      </div>
    </article>
  );
}

export default function PanelFamiliaPage() {
  const usuario = useSesion();
  const [pestanaActiva, setPestanaActiva] = useState(pestanaDesdeHash);

  useEffect(() => {
    requiereRol('familia');
  }, [usuario]);

  if (!usuario || usuario.rol !== 'familia') return null;

  const mascotas = obtenerMascotasDeFamilia(usuario.id);
  const nombresMascotas = mascotas.map((mascota) => mascota.nombre).join(' y ');

  function cambiarPestana(id) {
    setPestanaActiva(id);
    window.history.replaceState({}, '', `#${id}`);
  }

  function marcarLeido(id) {
    marcarMensajeLeido(id);
    mostrarNotificacion('Mensaje marcado como leído.', 'exito');
  }

  function resumen() {
    const reservas = obtenerReservasDeFamilia(usuario.id);
    const mensajes = obtenerMensajesDeUsuario(usuario.id);
    const favoritos = obtenerFavoritosDeUsuario(usuario.id);
    const proximas = reservas.filter(
      (reserva) => reserva.fecha >= hoyISO() && reserva.estado !== 'cancelada',
    );

    return (
      <>
        <div className="rejilla-indicadores mb-4">
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Próximas reservas</span>
            <strong className="tarjeta-indicador__valor">{proximas.length}</strong>
            <p className="tarjeta-indicador__detalle">
              {proximas[0]
                ? `La siguiente: ${formatearFecha(proximas[0].fecha)} a las ${proximas[0].hora}`
                : 'Sin reservas próximas'}
            </p>
          </article>
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Mis mascotas</span>
            <strong className="tarjeta-indicador__valor">{mascotas.length}</strong>
            <p className="tarjeta-indicador__detalle">
              {mascotas.map((mascota) => mascota.nombre).join(' y ') || 'Sin mascotas'}
            </p>
          </article>
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Mensajes nuevos</span>
            <strong className="tarjeta-indicador__valor">{contarMensajesNuevos(usuario.id)}</strong>
            <p className="tarjeta-indicador__detalle">{mensajes.length} mensajes en total</p>
          </article>
        </div>

        <div className="rejilla-resumen">
          <div className="columna-resumen">
            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Sus próximos cuidados</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="reservas" onClick={() => cambiarPestana('reservas')}>
                    Ver todas
                  </button>
                </div>
                <TablaReservas reservas={proximas.slice(0, 3)} />
              </div>
            </article>

            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Mensajes recientes</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="mensajes" onClick={() => cambiarPestana('mensajes')}>
                    Ver todos
                  </button>
                </div>
                <ListaMensajes mensajes={mensajes.slice(0, 2)} alMarcarLeido={marcarLeido} />
              </div>
            </article>
          </div>

          <div className="columna-resumen">
            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Mis mascotas</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="mascotas" onClick={() => cambiarPestana('mascotas')}>
                    Ver todas
                  </button>
                </div>
                <ListaMascotas mascotas={mascotas} />
              </div>
            </article>

            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Mis favoritos</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="favoritos" onClick={() => cambiarPestana('favoritos')}>
                    Ver todos
                  </button>
                </div>
                <ListaFavoritos favoritos={favoritos} />
              </div>
            </article>
          </div>
        </div>
      </>
    );
  }

  function reservas() {
    return (
      <article className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="tarjeta__cabecera">
            <h2 className="tarjeta__titulo">Mis reservas</h2>
            <a className="boton boton--primario boton--sm" href={RUTAS.profesionales}>Nueva reserva</a>
          </div>
          <TablaReservas reservas={obtenerReservasDeFamilia(usuario.id)} mostrarNota={false} />
        </div>
      </article>
    );
  }

  function vistaMascotas() {
    return (
      <div className="rejilla-mascotas">
        {mascotas.map((mascota) => (
          <article className="tarjeta tarjeta-mascota" key={mascota.id}>
            <img className="tarjeta-mascota__imagen" src={mascota.imagen} alt={mascota.nombre} />
            <div>
              <h2 className="tarjeta-mascota__nombre">{mascota.nombre}</h2>
              <p className="tarjeta-mascota__detalle">
                {mascota.raza} · {mascota.edad} · {mascota.peso}
              </p>
              <p className="tarjeta-mascota__detalle">{mascota.detalle}</p>
            </div>
          </article>
        ))}
      </div>
    );
  }

  function mensajes() {
    return (
      <article className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="tarjeta__cabecera">
            <h2 className="tarjeta__titulo">Mensajes</h2>
            <span className="etiqueta etiqueta--azul">{contarMensajesNuevos(usuario.id)} nuevos</span>
          </div>
          <ListaMensajes mensajes={obtenerMensajesDeUsuario(usuario.id)} alMarcarLeido={marcarLeido} />
        </div>
      </article>
    );
  }

  function favoritos() {
    const profesionales = obtenerFavoritosDeUsuario(usuario.id)
      .map((favorito) => obtenerProfesionalPorId(favorito.profesionalId))
      .filter(Boolean);

    return profesionales.length > 0 ? (
      <div className="row g-3">
        {profesionales.map((profesional) => (
          <div className="col-md-6" key={profesional.id}>
            <TarjetaProfesional profesional={profesional} />
          </div>
        ))}
      </div>
    ) : (
      <div className="estado-vacio">
        <i className="bi bi-heart" aria-hidden="true" />
        <p>Aún no tienes favoritos.</p>
        <a className="boton boton--primario boton--sm" href={RUTAS.profesionales}>Explorar profesionales</a>
      </div>
    );
  }

  function contenido() {
    switch (pestanaActiva) {
      case 'reservas':
        return reservas();
      case 'mascotas':
        return vistaMascotas();
      case 'mensajes':
        return mensajes();
      case 'favoritos':
        return favoritos();
      case 'cuenta':
        return <FormularioCuenta usuario={usuario} />;
      default:
        return resumen();
    }
  }

  return (
    <>
      <section className="seccion seccion--clara">
        <div className="contenedor">
          <div className="seccion__cabecera">
            <p className="etiqueta-seccion">Tu espacio Petcare</p>
            <h1 className="titulo-seccion">Cada cuidado, en su lugar.</h1>
            <p className="subtitulo-seccion">
              Un espacio para tu familia. Otro para tu actividad profesional. Cada cuenta conserva
              sus reservas, mensajes e ingresos por separado.
            </p>
          </div>

          <div className="panel-heroe">
            <span className="panel-heroe__chip" id="chip-panel">{usuario.nombre}</span>
            <p className="panel-heroe__etiqueta">Espacio de familias</p>
            <h2 className="panel-heroe__titulo" id="nombre-panel">
              Hola, {usuario.nombre.split(' ')[0]}. Ellos están en buenas manos.
            </h2>
            <p className="panel-heroe__texto" id="fecha-panel">
              Aquí tienes el día a día de {nombresMascotas || 'tus mascotas'}. {formatearFechaLarga(hoyISO())}.
            </p>
            <div className="panel-heroe__acciones">
              <a className="boton boton--claro" href={RUTAS.profesionales}>
                Reservar un cuidado <i className="bi bi-plus-lg" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="contenedor panel-contenido">
        <div className="pestanas pestanas-panel" id="pestanas-panel" role="tablist" aria-label="Secciones del panel">
          {PESTANAS.map((pestana) => (
            <button
              key={pestana.id}
              className={`pestanas__enlace ${pestanaActiva === pestana.id ? 'activo' : ''}`}
              type="button"
              data-tab={pestana.id}
              role="tab"
              aria-selected={pestanaActiva === pestana.id}
              onClick={() => cambiarPestana(pestana.id)}
            >
              {pestana.texto}
            </button>
          ))}
        </div>
        <div id="contenido-panel">{contenido()}</div>
      </section>
    </>
  );
}
