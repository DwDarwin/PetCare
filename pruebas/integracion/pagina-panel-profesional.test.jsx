import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { actualizar, restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { obtenerProfesionalPorId } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { obtenerReservaPorId } from '../../js/datos/repositorios/reservas.repositorio.js';
import {
  iniciarSesion,
  registrarUsuario,
  usuarioActual,
} from '../../js/nucleo/sesion.js';
import PanelProfesionalPage from '../../src/paginas/PanelProfesionalPage.jsx';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  window.history.replaceState({}, '', '/panel-profesional.html');
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('panel profesional', () => {
  it('redirige a acceso cuando no hay sesión y al panel familiar si el rol no coincide', () => {
    navegacion = interceptarNavegacion({
      pathname: '/panel-profesional.html',
      search: '',
      hash: '',
    });
    const { unmount } = render(<PanelProfesionalPage />);
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
    unmount();

    navegacion.restaurar();
    navegacion = interceptarNavegacion({
      pathname: '/panel-profesional.html',
      search: '',
      hash: '',
    });
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    render(<PanelProfesionalPage />);
    expect(navegacion.destino.href).toBe('/panel-familia.html');
  });

  it('pinta el resumen y atiende las solicitudes pendientes', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    const { container } = render(<PanelProfesionalPage />);

    expect(screen.getByText(/Hola, Ana\./)).toBeInTheDocument();
    expect(container.querySelectorAll('.tarjeta-indicador')).toHaveLength(3);
    expect(container.querySelectorAll('.solicitud-item')).toHaveLength(2);
    expect(container.querySelectorAll('.servicio-item')).toHaveLength(2);
    expect(container.querySelector('.disponibilidad')).not.toBeNull();
    expect(container.querySelector('.resumen-ingresos')).not.toBeNull();
    expect(container.querySelectorAll('.tabla-datos tbody tr')).toHaveLength(4);

    const aceptar = container.querySelector('[data-aceptar]');
    const idAceptada = aceptar.dataset.aceptar;
    fireEvent.click(aceptar);
    expect(obtenerReservaPorId(idAceptada).estado).toBe('confirmada');
    expect(document.body.textContent).toContain('Solicitud aceptada.');

    const rechazar = container.querySelector('[data-rechazar]');
    const idRechazada = rechazar.dataset.rechazar;
    fireEvent.click(rechazar);
    expect(obtenerReservaPorId(idRechazada).estado).toBe('cancelada');
    expect(document.body.textContent).toContain('Solicitud rechazada.');
  });

  it('navega entre agenda, solicitudes, servicios, ingresos y resumen', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    const { container } = render(<PanelProfesionalPage />);

    fireEvent.click(container.querySelector('[data-tab="agenda"]'));
    expect(window.location.hash).toBe('#agenda');
    expect(screen.getByText('Agenda completa')).toBeInTheDocument();
    expect(container.querySelectorAll('.tabla-datos tbody tr')).toHaveLength(13);

    fireEvent.click(container.querySelector('[data-tab="solicitudes"]'));
    expect(window.location.hash).toBe('#solicitudes');
    expect(container.querySelectorAll('.solicitud-item')).toHaveLength(2);

    fireEvent.click(container.querySelector('[data-tab="servicios"]'));
    expect(window.location.hash).toBe('#servicios');
    expect(container.querySelectorAll('.servicio-item')).toHaveLength(2);
    fireEvent.click(container.querySelector('[data-anadir-servicio]'));
    expect(document.body.textContent).toContain('Función de demostración');

    fireEvent.click(container.querySelector('[data-tab="ingresos"]'));
    expect(window.location.hash).toBe('#ingresos');
    expect(container.querySelectorAll('.tarjeta-indicador')).toHaveLength(3);
    expect(screen.getByText('Movimientos del mes')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="resumen"]'));
    expect(window.location.hash).toBe('#resumen');
    expect(screen.getByText('Tu agenda de hoy')).toBeInTheDocument();
  });

  it('muestra la agenda vacía de un profesional recién creado', () => {
    registrarUsuario({
      nombre: 'Pro Nueva',
      correo: 'pro-nueva-panel@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'profesional',
    });
    const { container } = render(<PanelProfesionalPage />);

    expect(screen.getByText('No hay reservas para mostrar.')).toBeInTheDocument();
    expect(screen.getByText('No tienes solicitudes pendientes. ¡Buen trabajo!')).toBeInTheDocument();
    expect(container.querySelectorAll('.servicio-item')).toHaveLength(1);

    fireEvent.click(container.querySelector('[data-tab="solicitudes"]'));
    expect(screen.getByText('No tienes solicitudes pendientes.')).toBeInTheDocument();
  });

  it('gestiona un perfil profesional inexistente', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    actualizar((estado) => {
      estado.profesionales = estado.profesionales.filter(
        (profesional) => profesional.usuarioId !== 'usr-ana',
      );
    });
    const { container } = render(<PanelProfesionalPage />);

    expect(screen.getByText('Tu perfil profesional aún no está creado.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver mi perfil público/ })).toHaveAttribute(
      'href',
      '/profesionales.html',
    );

    fireEvent.click(container.querySelector('[data-tab="agenda"]'));
    expect(screen.getByText('Completa tu perfil para ver tu agenda.')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="solicitudes"]'));
    expect(screen.getByText('Completa tu perfil para recibir solicitudes.')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="servicios"]'));
    expect(screen.getByText('Aún no has publicado servicios.')).toBeInTheDocument();
    fireEvent.click(container.querySelector('[data-anadir-servicio]'));
    expect(document.body.textContent).toContain('Función de demostración');

    fireEvent.click(container.querySelector('[data-tab="ingresos"]'));
    expect(screen.getByText('Completa tu perfil para ver tus ingresos.')).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-tab="perfil"]'));
    expect(screen.getByText('No encontramos tu perfil profesional.')).toBeInTheDocument();
  });

  it('valida y guarda el perfil profesional', () => {
    vi.useFakeTimers();
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    navegacion = interceptarNavegacion({
      pathname: '/panel-profesional.html',
      search: '',
      hash: '#perfil',
    });
    render(<PanelProfesionalPage />);

    expect(document.getElementById('perfil-nombre')).toHaveValue('Ana Torres');
    expect(document.getElementById('perfil-especialidad')).toHaveValue('Paseos y compañía');
    expect(document.getElementById('perfil-precio')).toHaveValue(30000);
    expect(document.getElementById('enlace-perfil-publico')).toHaveAttribute(
      'href',
      '/servicio.html?id=pro-ana',
    );

    fireEvent.change(document.getElementById('perfil-precio'), { target: { value: '0' } });
    fireEvent.submit(document.getElementById('formulario-perfil'));
    expect(document.body.textContent).toContain('Revisa el nombre, la especialidad y el precio.');
    expect(obtenerProfesionalPorId('pro-ana').precio).toBe(30000);

    fireEvent.change(document.getElementById('perfil-nombre'), { target: { value: 'Ana T.' } });
    fireEvent.change(document.getElementById('perfil-precio'), { target: { value: '35000' } });
    fireEvent.change(document.getElementById('perfil-disponibilidad'), {
      target: { value: 'Lunes a sábado · 08:00 a 17:00' },
    });
    fireEvent.change(document.getElementById('perfil-descripcion'), {
      target: { value: 'Descripción actualizada.' },
    });
    fireEvent.submit(document.getElementById('formulario-perfil'));

    expect(obtenerProfesionalPorId('pro-ana')).toMatchObject({
      nombre: 'Ana T.',
      precio: 35000,
      disponibilidad: 'Lunes a sábado · 08:00 a 17:00',
      descripcion: 'Descripción actualizada.',
    });
    expect(usuarioActual().nombre).toBe('Ana T.');
    expect(document.body.textContent).toContain('Perfil actualizado correctamente.');

    vi.runAllTimers();
    expect(navegacion.destino.reload).toHaveBeenCalled();
  });
});
