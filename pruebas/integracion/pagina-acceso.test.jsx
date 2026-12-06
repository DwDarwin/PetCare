import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import {
  iniciarSesion,
  obtenerSesion,
  usuarioActual,
} from '../../js/nucleo/sesion.js';
import { obtenerProfesionalPorUsuario } from '../../js/datos/repositorios/profesionales.repositorio.js';
import AccesoPage from '../../src/paginas/AccesoPage.jsx';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

function escribir(id, valor) {
  fireEvent.change(document.getElementById(id), { target: { value: valor } });
}

function completarLogin({ correo = 'lucia@petcare.com', contrasena = 'Petcare123!' } = {}) {
  escribir('login-correo', correo);
  escribir('login-contrasena', contrasena);
}

function completarRegistro({
  nombre = 'Nueva Familia',
  correo = 'nueva@petcare.com',
  contrasena = 'Petcare123!',
  confirmar = contrasena,
  terminos = true,
} = {}) {
  escribir('registro-nombre', nombre);
  escribir('registro-correo', correo);
  escribir('registro-contrasena', contrasena);
  escribir('registro-confirmar', confirmar);
  if (terminos) {
    fireEvent.click(document.getElementById('registro-terminos'));
  }
}

function enviar(idFormulario) {
  fireEvent.submit(document.getElementById(idFormulario));
}

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  navegacion = interceptarNavegacion({ pathname: '/acceso.html', search: '' });
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('página de acceso', () => {
  it('muestra la sesión activa y permite cerrarla', () => {
    vi.useFakeTimers();
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    render(<AccesoPage />);

    expect(screen.getByText(/Ya tienes una sesión activa como Lucía Martínez/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir a mi panel' })).toHaveAttribute(
      'href',
      '/panel-familia.html',
    );

    fireEvent.click(document.querySelector('[data-cerrar-sesion-acceso]'));
    expect(document.body.textContent).toContain('Sesión cerrada.');
    expect(obtenerSesion()).toBeNull();

    vi.runAllTimers();
    expect(navegacion.destino.reload).toHaveBeenCalled();
  });

  it('alterna la visibilidad de las contraseñas y avisa de Google', () => {
    render(<AccesoPage />);

    const login = document.getElementById('login-contrasena');
    expect(login).toHaveAttribute('type', 'password');
    fireEvent.click(document.querySelector('[data-ver-contrasena="login-contrasena"]'));
    expect(login).toHaveAttribute('type', 'text');
    fireEvent.click(document.querySelector('[data-ver-contrasena="login-contrasena"]'));
    expect(login).toHaveAttribute('type', 'password');

    fireEvent.click(document.querySelector('[data-ver-contrasena="registro-contrasena"]'));
    expect(document.getElementById('registro-contrasena')).toHaveAttribute('type', 'text');
    fireEvent.click(document.querySelector('[data-ver-contrasena="registro-confirmar"]'));
    expect(document.getElementById('registro-confirmar')).toHaveAttribute('type', 'text');

    fireEvent.click(document.querySelector('[data-google]'));
    expect(document.body.textContent).toContain('El acceso con Google estará disponible próximamente.');
  });

  it('valida el formulario de acceso y rechaza credenciales incorrectas', () => {
    render(<AccesoPage />);

    enviar('formulario-login');
    expect(screen.getByText('Escribe un correo electrónico válido.')).toBeInTheDocument();
    expect(screen.getByText('Escribe tu contraseña.')).toBeInTheDocument();
    expect(document.getElementById('login-correo')).toHaveAttribute('aria-invalid', 'true');

    completarLogin({ contrasena: 'incorrecta' });
    enviar('formulario-login');
    expect(document.getElementById('error-login').hidden).toBe(false);
    expect(
      within(document.getElementById('error-login')).getByText(/Correo o contraseña incorrectos/),
    ).toBeInTheDocument();
    expect(obtenerSesion()).toBeNull();
  });

  it('inicia sesión y vuelve a la ruta de retorno', () => {
    vi.useFakeTimers();
    navegacion.restaurar();
    navegacion = interceptarNavegacion({
      pathname: '/acceso.html',
      search: '?retorno=%2Fservicio.html%3Fid%3Dpro-ana',
    });
    render(<AccesoPage />);

    completarLogin();
    enviar('formulario-login');

    expect(document.body.textContent).toContain('¡Hola de nuevo, Lucía!');
    expect(usuarioActual().nombre).toBe('Lucía Martínez');

    vi.runAllTimers();
    expect(navegacion.destino.href).toBe('/servicio.html?id=pro-ana');
  });

  it('ignora un retorno externo y lleva al panel del rol', () => {
    vi.useFakeTimers();
    navegacion.restaurar();
    navegacion = interceptarNavegacion({
      pathname: '/acceso.html',
      search: '?retorno=%2F%2Fevil.example',
    });
    render(<AccesoPage />);

    completarLogin({ correo: 'ana@petcare.com' });
    enviar('formulario-login');
    vi.runAllTimers();
    expect(navegacion.destino.href).toBe('/panel-profesional.html');
  });

  it('respeta el rol elegido en la URL y permite cambiarlo', () => {
    navegacion.restaurar();
    navegacion = interceptarNavegacion({ pathname: '/acceso.html', search: '?rol=profesional' });
    render(<AccesoPage />);

    expect(document.getElementById('rol-profesional')).toBeChecked();
    fireEvent.click(document.getElementById('rol-familia'));
    expect(document.getElementById('rol-familia')).toBeChecked();
  });

  it('valida el registro, los términos y las contraseñas', () => {
    render(<AccesoPage />);

    enviar('formulario-registro');
    expect(screen.getByText('Escribe tu nombre y apellidos.')).toBeInTheDocument();
    expect(screen.getByText('Escribe un correo electrónico válido.')).toBeInTheDocument();
    expect(screen.getByText(/Debe tener al menos 8 caracteres/)).toBeInTheDocument();

    completarRegistro({ terminos: false });
    enviar('formulario-registro');
    expect(document.body.textContent).toContain(
      'Debes aceptar los términos y la política de privacidad.',
    );

    completarRegistro({ confirmar: 'Petcare321!' });
    enviar('formulario-registro');
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument();
    expect(obtenerSesion()).toBeNull();
  });

  it('rechaza un correo ya registrado', () => {
    render(<AccesoPage />);

    completarRegistro({ correo: 'lucia@petcare.com' });
    enviar('formulario-registro');

    expect(document.getElementById('error-registro').hidden).toBe(false);
    expect(
      within(document.getElementById('error-registro')).getByText(
        'Ya existe una cuenta con este correo electrónico.',
      ),
    ).toBeInTheDocument();
  });

  it('crea una cuenta de familia y redirige a su panel', () => {
    vi.useFakeTimers();
    render(<AccesoPage />);

    completarRegistro({ nombre: 'Nueva Familia', correo: 'nueva@petcare.com' });
    enviar('formulario-registro');

    expect(document.body.textContent).toContain('¡Tu cuenta está lista! Bienvenido a Petcare.');
    expect(obtenerSesion().rol).toBe('familia');
    expect(usuarioActual().nombre).toBe('Nueva Familia');

    vi.runAllTimers();
    expect(navegacion.destino.href).toBe('/panel-familia.html');
  });

  it('crea una cuenta profesional con su perfil', () => {
    vi.useFakeTimers();
    render(<AccesoPage />);

    fireEvent.click(document.getElementById('rol-profesional'));
    completarRegistro({ nombre: 'Nuevo Profesional', correo: 'pro-nuevo@petcare.com' });
    enviar('formulario-registro');

    const usuario = usuarioActual();
    expect(usuario.rol).toBe('profesional');
    expect(obtenerProfesionalPorUsuario(usuario.id)).toMatchObject({
      nombre: 'Nuevo Profesional',
      tipoServicio: 'paseos',
    });

    vi.runAllTimers();
    expect(navegacion.destino.href).toBe('/panel-profesional.html');
  });
});
