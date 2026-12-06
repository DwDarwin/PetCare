import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLAVES, RUTAS } from '../../js/config.js';
import {
  actualizar,
  guardarEstado,
  obtenerEstado,
  restablecerDemo,
  suscribir,
} from '../../js/nucleo/almacen.js';
import {
  eliminar,
  guardar,
  leer,
  limpiarTodo,
} from '../../js/nucleo/almacenamiento.js';
import {
  actualizarUsuario,
  cerrarSesion,
  iniciarSesion,
  obtenerRutaPanel,
  obtenerSesion,
  redirigirSiAutenticado,
  registrarUsuario,
  requiereRol,
  usuarioActual,
} from '../../js/nucleo/sesion.js';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
});

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
});

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('almacenamiento defensivo', () => {
  it('usa el valor por defecto cuando el JSON está corrupto', () => {
    sessionStorage.setItem('petcare:roto', '{no-es-json');
    expect(leer('petcare:roto', 'seguro')).toBe('seguro');
  });

  it('devuelve false cuando guardar o eliminar fallan', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('sin espacio');
    });
    expect(guardar('petcare:x', 1)).toBe(false);

    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(eliminar('petcare:x')).toBe(false);
  });

  it('limpia solo las claves de petcare', () => {
    guardar('petcare:uno', 1);
    guardar('petcare:dos', 2);
    sessionStorage.setItem('otra:clave', 'se queda');

    expect(limpiarTodo()).toBe(true);
    expect(leer('petcare:uno')).toBeNull();
    expect(leer('petcare:dos')).toBeNull();
    expect(sessionStorage.getItem('otra:clave')).toBe('se queda');
  });

  it('devuelve false al limpiar si el almacén falla', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    guardar('petcare:uno', 1);
    expect(limpiarTodo()).toBe(false);
  });
});

describe('almacén global', () => {
  it('notifica a los suscriptores y permite desuscribirse', () => {
    const suscriptor = vi.fn();
    const desuscribir = suscribir(suscriptor);

    const nuevo = actualizar((estado) => {
      estado.meta.version = 2;
      return estado;
    });

    expect(nuevo.meta.version).toBe(2);
    expect(suscriptor).toHaveBeenCalledWith(nuevo);

    desuscribir();
    actualizar((estado) => {
      estado.meta.version = 3;
    });
    expect(suscriptor).toHaveBeenCalledTimes(1);
  });

  it('persiste el estado manualmente', () => {
    obtenerEstado().meta.version = 7;
    guardarEstado();
    expect(leer(CLAVES.estado).meta.version).toBe(7);
  });

  it('usa el clon por JSON si structuredClone no está disponible', () => {
    vi.stubGlobal('structuredClone', undefined);
    const original = obtenerEstado();
    const copia = actualizar((estado) => {
      estado.meta.version = 9;
      return estado;
    });

    expect(copia).not.toBe(original);
    expect(copia.meta.version).toBe(9);
  });
});

describe('sesión adicional', () => {
  it('normaliza el correo al iniciar sesión', () => {
    const resultado = iniciarSesion('  LUCIA@PETCARE.COM  ', 'Petcare123!');
    expect(resultado.ok).toBe(true);
    expect(resultado.usuario.id).toBe('usr-lucia');
  });

  it('rechaza correos inexistentes', () => {
    const resultado = iniciarSesion('nadie@petcare.com', 'Petcare123!');
    expect(resultado.ok).toBe(false);
    expect(obtenerSesion()).toBeNull();
  });

  it('resuelve la ruta del panel por rol', () => {
    expect(obtenerRutaPanel('profesional')).toBe(RUTAS.panelProfesional);
    expect(obtenerRutaPanel('familia')).toBe(RUTAS.panelFamilia);
    expect(obtenerRutaPanel(undefined)).toBe(RUTAS.panelFamilia);
  });

  it('protege el acceso según el rol requerido', () => {
    navegacion = interceptarNavegacion({ pathname: '/panel-familia.html', search: '' });

    expect(requiereRol('familia')).toBeNull();
    expect(navegacion.destino.href).toBe('/acceso.html?retorno=%2Fpanel-familia.html');

    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    expect(requiereRol('familia').id).toBe('usr-lucia');

    navegacion.destino.href = '';
    expect(requiereRol('profesional')).toBeNull();
    expect(navegacion.destino.href).toBe(RUTAS.panelFamilia);
  });

  it('redirige al panel cuando ya hay sesión', () => {
    navegacion = interceptarNavegacion();
    expect(redirigirSiAutenticado()).toBeNull();

    iniciarSesion('ana@petcare.com', 'Petcare123!');
    expect(redirigirSiAutenticado().id).toBe('usr-ana');
    expect(navegacion.destino.href).toBe(RUTAS.panelProfesional);
  });

  it('actualiza los datos del usuario', () => {
    const actualizado = actualizarUsuario('usr-lucia', { telefono: '+57 300 000 0000' });
    expect(actualizado.telefono).toBe('+57 300 000 0000');
    expect(actualizarUsuario('no-existe', { telefono: 'x' })).toBeNull();
  });

  it('crea un perfil profesional al registrarse como profesional', () => {
    const antes = obtenerEstado().profesionales.length;

    const resultado = registrarUsuario({
      nombre: 'Nuevo Profesional',
      correo: 'nuevo-pro@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'profesional',
      telefono: '3001112233',
    });

    const profesionales = obtenerEstado().profesionales;
    expect(resultado.ok).toBe(true);
    expect(profesionales).toHaveLength(antes + 1);
    expect(profesionales.at(-1).usuarioId).toBe(resultado.usuario.id);
    expect(usuarioActual().rol).toBe('profesional');
  });

  it('cierra sesión sin afectar el estado global', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    cerrarSesion();
    expect(obtenerSesion()).toBeNull();
    expect(usuarioActual()).toBeNull();
  });
});
