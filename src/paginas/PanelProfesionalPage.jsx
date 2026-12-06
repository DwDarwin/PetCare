import { useEffect, useState } from 'react';
import { RUTAS } from '../../js/config.js';
import { obtenerMascotaPorId } from '../../js/datos/repositorios/mascotas.repositorio.js';
import {
  actualizarProfesional,
  obtenerProfesionalPorUsuario,
} from '../../js/datos/repositorios/profesionales.repositorio.js';
import { actualizarEstadoReserva, obtenerReservasDeProfesional } from '../../js/datos/repositorios/reservas.repositorio.js';
import { obtenerUsuarioPorId } from '../../js/datos/repositorios/usuarios.repositorio.js';
import {
  calcularComision,
  calcularIngresosMes,
  calcularIngresosSemana,
  calcularNeto,
  calcularReservasSemana,
} from '../../js/dominio/servicios/ingresos.js';
import { etiquetaEstado } from '../../js/dominio/servicios/reservas.js';
import { actualizarUsuario, requiereRol } from '../../js/nucleo/sesion.js';
import { formatearFecha, formatearFechaLarga, hoyISO } from '../../js/utilidades/fechas.js';
import { formatearMoneda } from '../../js/utilidades/formato.js';
import { mostrarNotificacion } from '../../js/componentes/ui/notificacion.js';
import { useSesion } from '../hooks/useSesion.js';

const PESTANAS = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'agenda', texto: 'Agenda' },
  { id: 'solicitudes', texto: 'Solicitudes' },
  { id: 'servicios', texto: 'Mis servicios' },
  { id: 'ingresos', texto: 'Ingresos' },
  { id: 'perfil', texto: 'Perfil profesional' },
];

function pestanaDesdeHash() {
  const actual = window.location.hash.replace('#', '') || 'resumen';
  return PESTANAS.some((pestana) => pestana.id === actual) ? actual : 'resumen';
}

function Tabla({ reservas, especialidad, mostrarNota = true }) {
  if (reservas.length === 0) {
    return (
      <div className="estado-vacio">
        <i className="bi bi-calendar2-week" aria-hidden="true" />
        <p>No hay reservas para mostrar.</p>
      </div>
    );
  }

  return (
    <>
      <div className="tabla-responsiva">
        <table className="tabla-datos">
          <thead>
            <tr>
              <th>Hora / mascota</th>
              <th>Familia</th>
              <th>Servicio</th>
              <th>Total / estado</th>
            </tr>
          </thead>
          <tbody>
            {reservas.map((reserva) => {
              const mascota = obtenerMascotaPorId(reserva.mascotaId);
              const familia = obtenerUsuarioPorId(reserva.familiaId);
              const estado = etiquetaEstado(reserva.estado);

              return (
                <tr key={reserva.id}>
                  <td>
                    <strong>{reserva.hora} · {mascota?.nombre ?? 'Mascota'}</strong>
                  </td>
                  <td>{familia?.nombre ?? 'Familia'}</td>
                  <td>{especialidad ?? 'Servicio'}</td>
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
      {mostrarNota && <p className="tabla-datos__nota">{formatearFechaLarga(hoyISO())}</p>}
    </>
  );
}

function SolicitudItem({ reserva, resumen = false, alAceptar, alRechazar }) {
  const mascota = obtenerMascotaPorId(reserva.mascotaId);
  const familia = obtenerUsuarioPorId(reserva.familiaId);

  return (
    <div className="solicitud-item">
      <div className="solicitud-item__info">
        <span className="solicitud-item__icono">
          <i className={`bi ${resumen ? 'bi-bell' : 'bi-calendar2-check'}`} aria-hidden="true" />
        </span>
        <div>
          <p className="solicitud-item__titulo">
            {resumen
              ? `${mascota?.nombre ?? 'Mascota'} quiere salir contigo.`
              : `${mascota?.nombre ?? 'Mascota'} · ${formatearFecha(reserva.fecha)} a las ${reserva.hora}`}
          </p>
          <p className="solicitud-item__detalle">
            {resumen
              ? `${familia?.nombre ?? 'Familia'} · ${formatearFecha(reserva.fecha)} · ${reserva.hora} · ${formatearMoneda(reserva.precio)}`
              : `${familia?.nombre ?? 'Familia'} · ${formatearMoneda(reserva.precio)} · ${reserva.notas ?? ''}`}
          </p>
        </div>
      </div>
      <div className="solicitud-item__acciones">
        <button
          className="boton boton--primario boton--sm"
          type="button"
          data-aceptar={reserva.id}
          onClick={() => alAceptar(reserva.id)}
        >
          Aceptar solicitud
        </button>
        <button
          className="boton boton--contorno boton--sm"
          type="button"
          data-rechazar={reserva.id}
          onClick={() => alRechazar(reserva.id)}
        >
          Rechazar
        </button>
      </div>
    </div>
  );
}

function ListaServicios({ servicios }) {
  if (!servicios || servicios.length === 0) {
    return <p className="texto-suave mb-0">Aún no has publicado servicios.</p>;
  }

  return (
    <div className="lista-servicios">
      {servicios.map((servicio) => (
        <div className="servicio-item" key={`${servicio.nombre}-${servicio.precio}`}>
          <p className="servicio-item__nombre">{servicio.nombre}</p>
          <p className="servicio-item__detalle">
            {formatearMoneda(servicio.precio)} · {servicio.duracion}
          </p>
          <span className="etiqueta etiqueta--amarilla">Publicado</span>
        </div>
      ))}
    </div>
  );
}

function FormularioPerfil({ profesional, usuario }) {
  const [datos, setDatos] = useState({
    nombre: profesional.nombre,
    especialidad: profesional.especialidad,
    precio: String(profesional.precio),
    disponibilidad: profesional.disponibilidad,
    descripcion: profesional.descripcion,
  });

  function guardar(evento) {
    evento.preventDefault();

    const precio = Number(datos.precio);
    if (!datos.nombre.trim() || !datos.especialidad.trim() || !Number.isFinite(precio) || precio <= 0) {
      mostrarNotificacion('Revisa el nombre, la especialidad y el precio.', 'error');
      return;
    }

    actualizarProfesional(profesional.id, {
      nombre: datos.nombre.trim(),
      especialidad: datos.especialidad.trim(),
      precio,
      disponibilidad: datos.disponibilidad.trim(),
      descripcion: datos.descripcion.trim(),
    });
    actualizarUsuario(usuario.id, { nombre: datos.nombre.trim() });
    mostrarNotificacion('Perfil actualizado correctamente.', 'exito');
    window.setTimeout(() => window.location.reload(), 650);
  }

  return (
    <article className="tarjeta">
      <div className="tarjeta__cuerpo">
        <h2 className="tarjeta__titulo mb-3">Perfil profesional</h2>
        <form className="formulario-perfil" id="formulario-perfil" noValidate onSubmit={guardar}>
          <div className="grupo-campos">
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="perfil-nombre">Nombre público</label>
              <input
                className="campo__control"
                id="perfil-nombre"
                name="nombre"
                type="text"
                value={datos.nombre}
                onChange={(evento) => setDatos((actual) => ({ ...actual, nombre: evento.target.value }))}
              />
            </div>
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="perfil-especialidad">Especialidad</label>
              <input
                className="campo__control"
                id="perfil-especialidad"
                name="especialidad"
                type="text"
                value={datos.especialidad}
                onChange={(evento) => setDatos((actual) => ({ ...actual, especialidad: evento.target.value }))}
              />
            </div>
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="perfil-precio">Precio base</label>
              <input
                className="campo__control"
                id="perfil-precio"
                name="precio"
                type="number"
                min="1000"
                step="1000"
                value={datos.precio}
                onChange={(evento) => setDatos((actual) => ({ ...actual, precio: evento.target.value }))}
              />
            </div>
            <div className="campo">
              <label className="campo__etiqueta" htmlFor="perfil-disponibilidad">Disponibilidad</label>
              <input
                className="campo__control"
                id="perfil-disponibilidad"
                name="disponibilidad"
                type="text"
                value={datos.disponibilidad}
                onChange={(evento) => setDatos((actual) => ({ ...actual, disponibilidad: evento.target.value }))}
              />
            </div>
            <div className="campo campo--completo">
              <label className="campo__etiqueta" htmlFor="perfil-descripcion">Descripción</label>
              <textarea
                className="campo__control"
                id="perfil-descripcion"
                name="descripcion"
                rows="4"
                value={datos.descripcion}
                onChange={(evento) => setDatos((actual) => ({ ...actual, descripcion: evento.target.value }))}
              />
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button className="boton boton--primario" type="submit">Guardar perfil</button>
            <a
              className="boton boton--contorno"
              href={`${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}`}
            >
              Ver mi perfil público
            </a>
          </div>
        </form>
      </div>
    </article>
  );
}

export default function PanelProfesionalPage() {
  const usuario = useSesion();
  const [pestanaActiva, setPestanaActiva] = useState(pestanaDesdeHash);

  useEffect(() => {
    requiereRol('profesional');
  }, [usuario]);

  if (!usuario || usuario.rol !== 'profesional') return null;

  const profesional = obtenerProfesionalPorUsuario(usuario.id);

  function cambiarPestana(id) {
    setPestanaActiva(id);
    window.history.replaceState({}, '', `#${id}`);
  }

  function aceptar(id) {
    actualizarEstadoReserva(id, 'confirmada');
    mostrarNotificacion('Solicitud aceptada. La familia recibirá una confirmación.', 'exito');
  }

  function rechazar(id) {
    actualizarEstadoReserva(id, 'cancelada');
    mostrarNotificacion('Solicitud rechazada.', 'info');
  }

  function anadirServicio() {
    mostrarNotificacion('Función de demostración: aquí podrías crear un nuevo servicio.', 'info');
  }

  function resumen() {
    if (!profesional) {
      return (
        <div className="estado-vacio">
          <i className="bi bi-person-badge" aria-hidden="true" />
          <p>Tu perfil profesional aún no está creado.</p>
        </div>
      );
    }

    const reservas = obtenerReservasDeProfesional(profesional.id);
    const hoy = reservas.filter((reserva) => reserva.fecha === hoyISO());
    const semana = calcularReservasSemana(reservas, profesional.id);
    const ingresos = calcularIngresosSemana(reservas, profesional.id);
    const comision = calcularComision(ingresos);
    const neto = calcularNeto(ingresos);
    const ingresoMes = calcularIngresosMes(reservas, profesional.id);
    const pendientes = reservas.filter((reserva) => reserva.estado === 'pendiente');

    return (
      <>
        <div className="rejilla-indicadores mb-4">
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Reservas esta semana</span>
            <strong className="tarjeta-indicador__valor">{semana}</strong>
            <p className="tarjeta-indicador__detalle">
              {hoy.length} {hoy.length === 1 ? 'servicio programado' : 'servicios programados'} para hoy
            </p>
          </article>
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Ingresos de la semana</span>
            <strong className="tarjeta-indicador__valor">{formatearMoneda(ingresos)}</strong>
            <p className="tarjeta-indicador__detalle">
              {formatearMoneda(neto)} netos · Comisión: {formatearMoneda(comision)}
            </p>
          </article>
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Tu valoración</span>
            <strong className="tarjeta-indicador__valor">
              {profesional.valoracion.toFixed(1).replace('.', ',')} / 5
            </strong>
            <p className="tarjeta-indicador__detalle">{profesional.opiniones} opiniones de familias</p>
          </article>
        </div>

        <div className="rejilla-resumen">
          <div className="columna-resumen">
            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Tu agenda de hoy</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="agenda" onClick={() => cambiarPestana('agenda')}>
                    Ver calendario
                  </button>
                </div>
                <Tabla reservas={hoy} especialidad={profesional.especialidad} />
              </div>
            </article>

            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Solicitudes por atender</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="solicitudes" onClick={() => cambiarPestana('solicitudes')}>
                    Ver todas
                  </button>
                </div>
                {pendientes.length === 0 ? (
                  <p className="texto-suave mb-0">No tienes solicitudes pendientes. ¡Buen trabajo!</p>
                ) : (
                  pendientes.slice(0, 2).map((reserva) => (
                    <SolicitudItem
                      key={reserva.id}
                      reserva={reserva}
                      resumen
                      alAceptar={aceptar}
                      alRechazar={rechazar}
                    />
                  ))
                )}
              </div>
            </article>
          </div>

          <div className="columna-resumen">
            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Mis servicios</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="servicios" onClick={() => cambiarPestana('servicios')}>
                    Gestionar
                  </button>
                </div>
                <ListaServicios servicios={profesional.servicios} />
              </div>
            </article>

            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <div className="tarjeta__cabecera">
                  <h2 className="tarjeta__titulo">Disponibilidad</h2>
                  <button className="enlace-pequeno" type="button" data-tab-directo="perfil" onClick={() => cambiarPestana('perfil')}>
                    Editar
                  </button>
                </div>
                <div className="disponibilidad">
                  <div className="disponibilidad__fila">
                    <span>Horario</span>
                    <strong>{profesional.disponibilidad}</strong>
                  </div>
                  <div className="disponibilidad__fila">
                    <span>Estado</span>
                    <span className="etiqueta etiqueta--verde">Aceptas nuevas reservas</span>
                  </div>
                </div>
              </div>
            </article>

            <article className="tarjeta">
              <div className="tarjeta__cuerpo">
                <h2 className="tarjeta__titulo mb-3">Resumen de ingresos</h2>
                <div className="resumen-ingresos">
                  <div className="resumen-ingresos__fila">
                    <span>Este mes</span>
                    <strong>{formatearMoneda(ingresoMes)}</strong>
                  </div>
                  <div className="resumen-ingresos__fila">
                    <span>Próxima transferencia</span>
                    <span>{formatearMoneda(neto)}</span>
                  </div>
                  <p className="campo__ayuda mb-0">Documento de seguro: renovar antes del día 15.</p>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div className="banner-ayuda mt-4">
          <div>
            <h2 className="banner-ayuda__titulo">Siempre hay alguien al otro lado.</h2>
            <p className="banner-ayuda__texto">
              Centro de ayuda · Servicio al cliente: hola@petcare.com · L–V, 9:00–18:00
            </p>
          </div>
          <a className="boton boton--claro" href="mailto:hola@petcare.com">Contactar con soporte</a>
        </div>
      </>
    );
  }

  function agenda() {
    if (!profesional) {
      return <div className="estado-vacio"><p>Completa tu perfil para ver tu agenda.</p></div>;
    }

    const reservas = obtenerReservasDeProfesional(profesional.id);
    return (
      <article className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="tarjeta__cabecera">
            <h2 className="tarjeta__titulo">Agenda completa</h2>
            <span className="etiqueta etiqueta--azul">{reservas.length} reservas</span>
          </div>
          <Tabla reservas={reservas} especialidad={profesional.especialidad} mostrarNota={false} />
        </div>
      </article>
    );
  }

  function solicitudes() {
    if (!profesional) {
      return <div className="estado-vacio"><p>Completa tu perfil para recibir solicitudes.</p></div>;
    }

    const pendientes = obtenerReservasDeProfesional(profesional.id)
      .filter((reserva) => reserva.estado === 'pendiente');

    return (
      <article className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="tarjeta__cabecera">
            <h2 className="tarjeta__titulo">Solicitudes por atender</h2>
            <span className="etiqueta etiqueta--amarilla">{pendientes.length} pendientes</span>
          </div>
          {pendientes.length === 0 ? (
            <p className="texto-suave mb-0">No tienes solicitudes pendientes.</p>
          ) : (
            pendientes.map((reserva) => (
              <SolicitudItem
                key={reserva.id}
                reserva={reserva}
                alAceptar={aceptar}
                alRechazar={rechazar}
              />
            ))
          )}
        </div>
      </article>
    );
  }

  function servicios() {
    return (
      <article className="tarjeta">
        <div className="tarjeta__cuerpo">
          <div className="tarjeta__cabecera">
            <h2 className="tarjeta__titulo">Mis servicios</h2>
            <button className="boton boton--primario boton--sm" type="button" data-anadir-servicio onClick={anadirServicio}>
              Añadir servicio
            </button>
          </div>
          <ListaServicios servicios={profesional?.servicios} />
        </div>
      </article>
    );
  }

  function ingresos() {
    if (!profesional) {
      return <div className="estado-vacio"><p>Completa tu perfil para ver tus ingresos.</p></div>;
    }

    const reservas = obtenerReservasDeProfesional(profesional.id);
    const semana = calcularIngresosSemana(reservas, profesional.id);
    const mes = calcularIngresosMes(reservas, profesional.id);
    const comision = calcularComision(mes);

    return (
      <>
        <div className="rejilla-indicadores mb-4">
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Ingresos de la semana</span>
            <strong className="tarjeta-indicador__valor">{formatearMoneda(semana)}</strong>
          </article>
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Ingresos del mes</span>
            <strong className="tarjeta-indicador__valor">{formatearMoneda(mes)}</strong>
          </article>
          <article className="tarjeta tarjeta-indicador">
            <span className="tarjeta-indicador__etiqueta">Comisión Petcare</span>
            <strong className="tarjeta-indicador__valor">{formatearMoneda(comision)}</strong>
          </article>
        </div>
        <article className="tarjeta">
          <div className="tarjeta__cuerpo">
            <h2 className="tarjeta__titulo mb-3">Movimientos del mes</h2>
            <Tabla
              reservas={reservas.filter((reserva) => reserva.estado !== 'cancelada')}
              especialidad={profesional.especialidad}
              mostrarNota={false}
            />
          </div>
        </article>
      </>
    );
  }

  function perfil() {
    if (!profesional) {
      return <div className="estado-vacio"><p>No encontramos tu perfil profesional.</p></div>;
    }

    return <FormularioPerfil profesional={profesional} usuario={usuario} />;
  }

  function contenido() {
    switch (pestanaActiva) {
      case 'agenda':
        return agenda();
      case 'solicitudes':
        return solicitudes();
      case 'servicios':
        return servicios();
      case 'ingresos':
        return ingresos();
      case 'perfil':
        return perfil();
      default:
        return resumen();
    }
  }

  return (
    <>
      <section className="seccion seccion--clara">
        <div className="contenedor">
          <div className="panel-heroe">
            <span className="panel-heroe__chip" id="chip-panel">{usuario.nombre}</span>
            <p className="panel-heroe__etiqueta">Espacio profesional</p>
            <h1 className="panel-heroe__titulo" id="nombre-panel">
              Hola, {usuario.nombre.split(' ')[0]}. Tu vocación mueve colas.
            </h1>
            <p className="panel-heroe__texto" id="especialidad-panel">
              {profesional
                ? `Gestiona tu actividad de ${profesional.especialidad.toLowerCase()} en ${profesional.zona}, ${profesional.ciudad}.`
                : 'Completa tu perfil profesional para empezar a recibir solicitudes.'}
            </p>
            <div className="panel-heroe__acciones">
              <a
                className="boton boton--claro"
                id="enlace-perfil-publico"
                href={profesional ? `${RUTAS.servicio}?id=${encodeURIComponent(profesional.id)}` : RUTAS.profesionales}
              >
                Ver mi perfil público <i className="bi bi-arrow-up-right" aria-hidden="true" />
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
