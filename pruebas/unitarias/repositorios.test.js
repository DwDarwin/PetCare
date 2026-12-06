import { beforeEach, describe, expect, it } from 'vitest';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import {
  actualizarProfesional,
  obtenerProfesionalPorId,
  obtenerProfesionalPorUsuario,
  obtenerProfesionales,
} from '../../js/datos/repositorios/profesionales.repositorio.js';
import {
  obtenerServicioPorId,
  obtenerServicios,
} from '../../js/datos/repositorios/servicios.repositorio.js';
import {
  obtenerMascotaPorId,
  obtenerMascotasDeFamilia,
} from '../../js/datos/repositorios/mascotas.repositorio.js';
import {
  obtenerUsuarioPorCorreo,
  obtenerUsuarioPorId,
  obtenerUsuarios,
} from '../../js/datos/repositorios/usuarios.repositorio.js';
import {
  actualizarEstadoReserva,
  crearReserva,
  obtenerReservaPorId,
  obtenerReservas,
  obtenerReservasDeFamilia,
  obtenerReservasDeProfesional,
} from '../../js/datos/repositorios/reservas.repositorio.js';
import {
  alternarFavorito,
  esFavorito,
  obtenerFavoritosDeUsuario,
} from '../../js/datos/repositorios/favoritos.repositorio.js';
import {
  contarMensajesNuevos,
  marcarMensajeLeido,
  obtenerMensajesDeUsuario,
} from '../../js/datos/repositorios/mensajes.repositorio.js';

beforeEach(() => {
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
});

describe('repositorio de servicios', () => {
  it('lista servicios y busca por id', () => {
    expect(obtenerServicios().length).toBeGreaterThan(0);
    expect(obtenerServicioPorId('paseos').nombre).toBe('Paseos');
    expect(obtenerServicioPorId('no-existe')).toBeNull();
  });
});

describe('repositorio de profesionales', () => {
  it('lista, busca por id y por usuario', () => {
    expect(obtenerProfesionales().length).toBeGreaterThanOrEqual(6);
    expect(obtenerProfesionalPorId('pro-ana').nombre).toBe('Ana Torres');
    expect(obtenerProfesionalPorId('no-existe')).toBeNull();
    expect(obtenerProfesionalPorUsuario('usr-ana').id).toBe('pro-ana');
    expect(obtenerProfesionalPorUsuario('no-existe')).toBeNull();
  });

  it('actualiza un profesional existente y devuelve null si no existe', () => {
    const actualizado = actualizarProfesional('pro-ana', { precio: 35000 });
    expect(actualizado.precio).toBe(35000);
    expect(obtenerProfesionalPorId('pro-ana').precio).toBe(35000);
    expect(actualizarProfesional('no-existe', { precio: 1 })).toBeNull();
  });
});

describe('repositorio de mascotas', () => {
  it('lista mascotas por familia y busca por id', () => {
    expect(obtenerMascotasDeFamilia('usr-lucia')).toHaveLength(2);
    expect(obtenerMascotasDeFamilia('sin-mascotas')).toEqual([]);
    expect(obtenerMascotaPorId('mas-milo').nombre).toBe('Milo');
    expect(obtenerMascotaPorId('no-existe')).toBeNull();
  });
});

describe('repositorio de usuarios', () => {
  it('lista usuarios y busca por id y correo', () => {
    expect(obtenerUsuarios()).toHaveLength(4);
    expect(obtenerUsuarioPorId('usr-lucia').nombre).toBe('Lucía Martínez');
    expect(obtenerUsuarioPorId('no-existe')).toBeNull();
    expect(obtenerUsuarioPorCorreo('  LUCIA@PETCARE.COM ').id).toBe('usr-lucia');
    expect(obtenerUsuarioPorCorreo('no-existe@petcare.com')).toBeNull();
  });
});

describe('repositorio de reservas', () => {
  it('consulta reservas por id, familia y profesional', () => {
    const reserva = crearReserva({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha: '2030-02-01',
      hora: '10:00',
      precio: 30000,
    });

    expect(obtenerReservas().some((item) => item.id === reserva.id)).toBe(true);
    expect(obtenerReservaPorId(reserva.id).id).toBe(reserva.id);
    expect(obtenerReservaPorId('no-existe')).toBeNull();
    expect(obtenerReservasDeFamilia('usr-lucia').some((item) => item.id === reserva.id)).toBe(
      true,
    );
    expect(
      obtenerReservasDeProfesional('pro-ana').some((item) => item.id === reserva.id),
    ).toBe(true);
  });

  it('actualiza el estado y devuelve null si la reserva no existe', () => {
    const reserva = crearReserva({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha: '2030-02-02',
      hora: '11:00',
      precio: 30000,
    });

    expect(actualizarEstadoReserva(reserva.id, 'completada').estado).toBe('completada');
    expect(actualizarEstadoReserva('no-existe', 'completada')).toBeNull();
  });
});

describe('repositorio de favoritos', () => {
  it('consulta y alterna favoritos por usuario', () => {
    expect(obtenerFavoritosDeUsuario('usr-carlos')).toHaveLength(0);
    expect(esFavorito('usr-carlos', 'pro-ana')).toBe(false);

    expect(alternarFavorito('usr-carlos', 'pro-ana')).toBe(true);
    expect(obtenerFavoritosDeUsuario('usr-carlos')).toHaveLength(1);
    expect(esFavorito('usr-carlos', 'pro-ana')).toBe(true);

    expect(alternarFavorito('usr-carlos', 'pro-ana')).toBe(false);
    expect(obtenerFavoritosDeUsuario('usr-carlos')).toHaveLength(0);
  });
});

describe('repositorio de mensajes', () => {
  it('lista mensajes y cuenta los no leídos de un usuario', () => {
    expect(obtenerMensajesDeUsuario('usr-lucia')).toHaveLength(2);
    expect(obtenerMensajesDeUsuario('sin-mensajes')).toEqual([]);
    expect(contarMensajesNuevos('usr-lucia')).toBe(2);
    expect(contarMensajesNuevos('sin-mensajes')).toBe(0);
  });

  it('marca un mensaje como leído sin afectar los demás', () => {
    marcarMensajeLeido('msg-1');

    expect(contarMensajesNuevos('usr-lucia')).toBe(1);
    expect(obtenerMensajesDeUsuario('usr-lucia').find((m) => m.id === 'msg-1').leido).toBe(
      true,
    );

    expect(() => marcarMensajeLeido('no-existe')).not.toThrow();
    expect(contarMensajesNuevos('usr-lucia')).toBe(1);
  });
});
