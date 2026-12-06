import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { contarMensajesNuevos } from '../../js/datos/repositorios/mensajes.repositorio.js';
import {
  iniciarSesion,
  registrarUsuario,
  usuarioActual,
} from '../../js/nucleo/sesion.js';
import PanelFamiliaPage from '../../src/paginas/PanelFamiliaPage.jsx';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

function irAPanel(hash = '') {
  window.history.replaceState({}, '', `/panel-familia.html${hash}`);
}

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  irAPanel();
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('panel de familia', () => {
  it('redirige a acceso cuando no hay sesión y al panel correcto si el rol no coincide', () => {
    navegacion = interceptarNavegacion({ pathname: '/panel-familia.html', search: '', hash: '' });
    const { unmount } = render(<PanelFamiliaPage />);
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
    unmount();

    navegacion.restaurar();
    navegacion = interceptarNavegacion({ pathname: '/panel-familia.html', search: '', hash: '' });
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    render(<PanelFamiliaPage />);
    expect(navegacion.destino.href).toBe('/panel-profesional.html');
  });

  it('pinta el resumen y navega entre las pestañas', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    const { container } = render(<PanelFamiliaPage />);

    expect(screen.getByText(/Hola, Lucía\./)).toBeInTheDocument();
    expect(container.querySelectorAll('.tarjeta-indicador')).toHaveLength(3);
    expect(container.querySelectorAll('.mascota-item')).toHaveLength(2);
    expect(container.querySelectorAll('.mensaje-item')).toHaveLength(2);
    expect(container.querySelectorAll('.mensaje-item--nuevo')).toHaveLength(2);
    expect(container.querySelectorAll('.favorito-item')).toHaveLength(3);
    expect(container.querySelectorAll('.tabla-datos tbody tr')).toHaveLength(3);

    const botonLeido = container.querySelector('[data-mensaje-leido]');
    fireEvent.click(botonLeido);
    expect(contarMensajesNuevos('usr-lucia')).toBe(1);
    expect(document.body.textContent).toContain('Mensaje marcado como leído.');

    fireEvent.click(container.querySelector('[data-tab-directo="reservas"]'));
    expect(window.location.hash).toBe('#reservas');
    expect(container.querySelector('[data-tab="reservas"]')).toHaveClass('activo');
    expect(screen.getByRole('heading', { name: 'Mis reservas' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Nueva reserva' })).toHaveAttribute(
      'href',
      '/profesionales.html',
    );

    fireEvent.click(container.querySelector('[data-tab="mascotas"]'));
    expect(window.location.hash).toBe('#mascotas');
    expect(container.querySelectorAll('.tarjeta-mascota')).toHaveLength(2);

    fireEvent.click(container.querySelector('[data-tab="mensajes"]'));
    expect(window.location.hash).toBe('#mensajes');
    expect(container.querySelectorAll('.mensaje-item')).toHaveLength(2);
    expect(screen.getByText('1 nuevos')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="favoritos"]'));
    expect(window.location.hash).toBe('#favoritos');
    expect(container.querySelectorAll('.tarjeta-profesional')).toHaveLength(3);

    fireEvent.click(container.querySelector('[data-tab="cuenta"]'));
    expect(document.getElementById('formulario-cuenta')).toBeInTheDocument();
  });

  it('muestra los estados vacíos de mensajes y favoritos', () => {
    iniciarSesion('marta@petcare.com', 'Petcare123!');
    const { container } = render(<PanelFamiliaPage />);

    expect(screen.getByText('No tienes mensajes por ahora.')).toBeInTheDocument();
    expect(screen.getByText('Aún no tienes favoritos. Guarda los perfiles que más te gusten.')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="mensajes"]'));
    expect(screen.getByText('No tienes mensajes por ahora.')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="favoritos"]'));
    expect(screen.getByText('Aún no tienes favoritos.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorar profesionales' })).toHaveAttribute(
      'href',
      '/profesionales.html',
    );
  });

  it('muestra el estado vacío de mascotas en una cuenta nueva', () => {
    registrarUsuario({
      nombre: 'Familia Nueva',
      correo: 'familia-nueva@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'familia',
    });
    const { container } = render(<PanelFamiliaPage />);

    expect(screen.getByText('Aún no has registrado mascotas.')).toBeInTheDocument();
    expect(screen.getByText('Sin mascotas')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="mascotas"]'));
    expect(container.querySelectorAll('.tarjeta-mascota')).toHaveLength(0);
  });

  it('restaura la pestaña indicada en el hash', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    irAPanel('#mascotas');
    const { container } = render(<PanelFamiliaPage />);

    expect(container.querySelector('[data-tab="mascotas"]')).toHaveClass('activo');
    expect(container.querySelectorAll('.tarjeta-mascota')).toHaveLength(2);
  });

  it('vuelve al resumen cuando el hash no es válido', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    irAPanel('#desconocida');
    const { container } = render(<PanelFamiliaPage />);

    expect(container.querySelector('[data-tab="resumen"]')).toHaveClass('activo');
    expect(container.querySelectorAll('.tarjeta-indicador')).toHaveLength(3);
  });

  it('valida y guarda los datos de la cuenta', () => {
    vi.useFakeTimers();
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    navegacion = interceptarNavegacion({ pathname: '/panel-familia.html', search: '', hash: '' });
    render(<PanelFamiliaPage />);

    fireEvent.click(document.querySelector('[data-tab="cuenta"]'));
    expect(document.getElementById('cuenta-correo')).toHaveAttribute('readonly');
    expect(document.getElementById('cuenta-correo')).toHaveValue('lucia@petcare.com');

    fireEvent.change(document.getElementById('cuenta-nombre'), { target: { value: '   ' } });
    fireEvent.submit(document.getElementById('formulario-cuenta'));
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(usuarioActual().nombre).toBe('Lucía Martínez');

    fireEvent.change(document.getElementById('cuenta-nombre'), { target: { value: 'Lucía M.' } });
    fireEvent.change(document.getElementById('cuenta-telefono'), {
      target: { value: '+57 300 000 0000' },
    });
    fireEvent.change(document.getElementById('cuenta-ciudad'), { target: { value: 'Medellín' } });
    fireEvent.submit(document.getElementById('formulario-cuenta'));

    expect(usuarioActual()).toMatchObject({
      nombre: 'Lucía M.',
      telefono: '+57 300 000 0000',
      ciudad: 'Medellín',
    });
    expect(document.body.textContent).toContain('Datos actualizados correctamente.');

    vi.runAllTimers();
    expect(navegacion.destino.reload).toHaveBeenCalled();
  });
});
