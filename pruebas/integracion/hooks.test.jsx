import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { actualizar, restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion, usuarioActual } from '../../js/nucleo/sesion.js';
import { esFavorito } from '../../js/datos/repositorios/favoritos.repositorio.js';
import { useEstado } from '../../src/hooks/useEstado.js';
import { useSesion } from '../../src/hooks/useSesion.js';
import { useBuscador } from '../../src/hooks/useBuscador.js';
import { useFavorito } from '../../src/hooks/useFavorito.js';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('useEstado', () => {
  it('expone el estado y reacciona a los cambios', () => {
    const { result } = renderHook(() => useEstado());
    expect(result.current.usuarios).toHaveLength(4);

    act(() => {
      actualizar((estado) => {
        estado.meta.version = 5;
      });
    });

    expect(result.current.meta.version).toBe(5);
  });
});

describe('useSesion', () => {
  it('devuelve null sin sesión y el usuario cuando inicia sesión', () => {
    const invitado = renderHook(() => useSesion());
    expect(invitado.result.current).toBeNull();

    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    const autenticado = renderHook(() => useSesion());
    expect(autenticado.result.current.correo).toBe('lucia@petcare.com');
  });

  it('refleja el rol profesional', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    const { result } = renderHook(() => useSesion());
    expect(result.current.rol).toBe('profesional');
  });
});

describe('useBuscador', () => {
  it('inicializa los valores y delega la búsqueda', () => {
    const alBuscar = vi.fn();
    const { result } = renderHook(() =>
      useBuscador({
        valoresIniciales: { servicio: 'paseos', ubicacion: 'Chicó', fecha: '2026-01-05' },
        alBuscar,
      }),
    );

    expect(result.current.servicio).toBe('paseos');
    expect(result.current.ubicacion).toBe('Chicó');
    expect(result.current.fecha).toBe('2026-01-05');

    act(() => result.current.setServicio('veterinaria'));
    act(() => result.current.setUbicacion('  Usaquén  '));
    act(() => result.current.setFecha('2026-02-10'));
    act(() => result.current.enviar({ preventDefault: vi.fn() }));

    expect(alBuscar).toHaveBeenCalledWith({
      servicio: 'veterinaria',
      ubicacion: 'Usaquén',
      fecha: '2026-02-10',
    });
  });

  it('navega al catálogo cuando no hay callback', () => {
    navegacion = interceptarNavegacion();
    const { result } = renderHook(() => useBuscador());

    act(() => {
      result.current.setServicio('alojamiento');
      result.current.setUbicacion('Cedritos');
    });
    act(() => result.current.enviar());

    expect(navegacion.assign).toHaveBeenCalledWith(
      '/profesionales.html?servicio=alojamiento&ubicacion=Cedritos',
    );
  });
});

describe('useFavorito', () => {
  it('invita a iniciar sesión a los visitantes', () => {
    vi.useFakeTimers();
    navegacion = interceptarNavegacion({ pathname: '/inicio.html', search: '' });
    const { result } = renderHook(() => useFavorito('pro-ana'));

    expect(result.current.favorito).toBe(false);
    act(() => result.current.alternar());

    expect(document.body.textContent).toContain('Inicia sesión para guardar tus favoritos.');
    vi.runAllTimers();
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
  });

  it('alterna favoritos para una familia', () => {
    iniciarSesion('carlos@petcare.com', 'Petcare123!');
    const { result } = renderHook(() => useFavorito('pro-ana'));

    expect(result.current.favorito).toBe(false);
    act(() => result.current.alternar());
    expect(result.current.favorito).toBe(true);
    expect(esFavorito(usuarioActual().id, 'pro-ana')).toBe(true);

    act(() => result.current.alternar());
    expect(result.current.favorito).toBe(false);
    expect(document.body.textContent).toContain('Eliminado de tus favoritos.');
  });

  it('rechaza favoritos de cuentas profesionales', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    const { result } = renderHook(() => useFavorito('pro-ana'));

    act(() => result.current.alternar());
    expect(document.body.textContent).toContain(
      'Solo las cuentas de familia pueden guardar favoritos.',
    );
  });

  it('lee el favorito existente de la sesión', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    const { result } = renderHook(() => useFavorito('pro-ana'));
    expect(result.current.favorito).toBe(true);
  });
});
