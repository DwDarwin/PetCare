import { beforeEach, describe, expect, it } from 'vitest';
import {
  eliminar,
  guardar,
  leer,
  limpiarTodo,
} from '../../js/nucleo/almacenamiento.js';
import { obtenerEstado, restablecerDemo } from '../../js/nucleo/almacen.js';
import {
  cerrarSesion,
  iniciarSesion,
  obtenerSesion,
  registrarUsuario,
  usuarioActual,
} from '../../js/nucleo/sesion.js';
import { alternarFavorito, esFavorito, obtenerFavoritosDeUsuario } from '../../js/datos/repositorios/favoritos.repositorio.js';
import {
  actualizarEstadoReserva,
  crearReserva,
  obtenerReservasDeFamilia,
} from '../../js/datos/repositorios/reservas.repositorio.js';

beforeEach(() => {
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
});

describe('almacenamiento', () => {
  it('guarda, lee y elimina valores serializados', () => {
    expect(guardar('petcare:prueba', { valor: 42 })).toBe(true);
    expect(leer('petcare:prueba')).toEqual({ valor: 42 });
    expect(eliminar('petcare:prueba')).toBe(true);
    expect(leer('petcare:prueba', 'por-defecto')).toBe('por-defecto');
  });

  it('devuelve el valor por defecto cuando la clave no existe', () => {
    expect(leer('petcare:inexistente')).toBeNull();
    expect(leer('petcare:inexistente', [])).toEqual([]);
  });
});

describe('sesión', () => {
  it('inicia sesión con credenciales válidas', () => {
    const resultado = iniciarSesion('lucia@petcare.com', 'Petcare123!');
    expect(resultado.ok).toBe(true);
    expect(resultado.usuario.rol).toBe('familia');
    expect(obtenerSesion().idUsuario).toBe('usr-lucia');
    expect(usuarioActual().nombre).toBe('Lucía Martínez');
  });

  it('rechaza credenciales incorrectas', () => {
    const resultado = iniciarSesion('lucia@petcare.com', 'incorrecta');
    expect(resultado.ok).toBe(false);
    expect(resultado.mensaje).toMatch(/incorrectos/);
    expect(usuarioActual()).toBeNull();
  });

  it('permite iniciar sesión como profesional', () => {
    const resultado = iniciarSesion('ana@petcare.com', 'Petcare123!');
    expect(resultado.ok).toBe(true);
    expect(resultado.usuario.rol).toBe('profesional');
  });

  it('cierra la sesión activa', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    cerrarSesion();
    expect(obtenerSesion()).toBeNull();
    expect(usuarioActual()).toBeNull();
  });

  it('registra una cuenta nueva y la deja autenticada', () => {
    const resultado = registrarUsuario({
      nombre: 'Nueva Familia',
      correo: 'nueva@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'familia',
    });

    expect(resultado.ok).toBe(true);
    expect(usuarioActual().correo).toBe('nueva@petcare.com');
    expect(obtenerEstado().usuarios).toHaveLength(5);
  });

  it('rechaza correos ya registrados', () => {
    const resultado = registrarUsuario({
      nombre: 'Otra Lucía',
      correo: 'lucia@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'familia',
    });

    expect(resultado.ok).toBe(false);
    expect(resultado.mensaje).toMatch(/Ya existe/);
  });
});

describe('favoritos', () => {
  it('alterna un favorito y consulta su estado', () => {
    expect(esFavorito('usr-carlos', 'pro-ana')).toBe(false);

    expect(alternarFavorito('usr-carlos', 'pro-ana')).toBe(true);
    expect(esFavorito('usr-carlos', 'pro-ana')).toBe(true);
    expect(obtenerFavoritosDeUsuario('usr-carlos')).toHaveLength(1);

    expect(alternarFavorito('usr-carlos', 'pro-ana')).toBe(false);
    expect(esFavorito('usr-carlos', 'pro-ana')).toBe(false);
  });
});

describe('reservas', () => {
  it('crea una reserva y la asocia a la familia', () => {
    const reserva = crearReserva({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha: '2030-01-10',
      hora: '10:00',
      precio: 30000,
    });

    const reservas = obtenerReservasDeFamilia('usr-lucia');
    expect(reservas.some((item) => item.id === reserva.id)).toBe(true);
    expect(reserva.estado).toBe('pendiente');
  });

  it('actualiza el estado de una reserva', () => {
    const reserva = crearReserva({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha: '2030-01-11',
      hora: '11:00',
      precio: 30000,
    });

    const actualizada = actualizarEstadoReserva(reserva.id, 'confirmada');
    expect(actualizada.estado).toBe('confirmada');
  });
});
