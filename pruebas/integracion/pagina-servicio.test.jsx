import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLAVES } from '../../js/config.js';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { guardar, limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion } from '../../js/nucleo/sesion.js';
import { generarProximosDias } from '../../js/utilidades/fechas.js';
import ServicioPage from '../../src/paginas/ServicioPage.jsx';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  document.title = 'Petcare';
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('página de detalle del servicio', () => {
  it('muestra el estado vacío cuando el perfil no existe', () => {
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=no-existe' });
    render(<ServicioPage />);

    expect(screen.getByText('No encontramos este perfil')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todos los profesionales' })).toHaveAttribute(
      'href',
      '/profesionales.html',
    );
  });

  it('pinta el detalle, la galería, el perfil y la tarjeta de reserva', () => {
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    render(<ServicioPage />);

    expect(document.title).toBe('Ana Torres · Petcare');
    expect(screen.getByRole('heading', { level: 1, name: 'Paseos y compañía' })).toBeInTheDocument();
    expect(screen.getAllByText(/Cuidadora y paseadora/).length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.incluye-item')).toHaveLength(3);
    expect(document.querySelectorAll('#galeria-servicio img')).toHaveLength(1);
    expect(screen.getByText('Identidad verificada por Petcare')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Ana Torres' })).toBeInTheDocument();
    expect(document.querySelector('#tarjeta-reserva [data-solicitar]')).toBeDisabled();
    expect(screen.getByText('Inicia sesión como familia para elegir a tu mascota.')).toBeInTheDocument();
  });

  it('alterna el favorito en una cuenta de familia', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    render(<ServicioPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Quitar de favoritos' }));
    expect(screen.getByRole('button', { name: 'Guardar en favoritos' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(document.body.textContent).toContain('Eliminado de tus favoritos.');

    fireEvent.click(screen.getByRole('button', { name: 'Guardar en favoritos' }));
    expect(screen.getByRole('button', { name: 'Quitar de favoritos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.body.textContent).toContain('Guardado en tus favoritos.');
  });

  it('pide iniciar sesión a una visita y avisa a las cuentas profesionales', () => {
    vi.useFakeTimers();
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    const { unmount } = render(<ServicioPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Guardar en favoritos' }));
    expect(document.body.textContent).toContain('Inicia sesión para guardar tus favoritos.');
    vi.runAllTimers();
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
    unmount();

    navegacion.restaurar();
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    render(<ServicioPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en favoritos' }));
    expect(document.body.textContent).toContain(
      'Solo las cuentas de familia pueden guardar favoritos.',
    );
  });

  it('restaura la fecha y la hora de una intención de reserva', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    const fecha = generarProximosDias(4, new Date())[1].iso;
    guardar(CLAVES.intencionReserva, { profesionalId: 'pro-ana', fecha, hora: '16:00' });

    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    render(<ServicioPage />);

    expect(document.querySelector(`[data-dia="${fecha}"]`)).toHaveClass('activo');
    expect(document.querySelector('[data-hora="16:00"]')).toHaveClass('activa');
    expect(document.querySelector('[data-solicitar]')).not.toBeDisabled();
    expect(document.querySelector('[data-mascota]').options).toHaveLength(2);
  });

  it('ignora la intención cuando pertenece a otro profesional', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    const fecha = generarProximosDias(4, new Date())[1].iso;
    guardar(CLAVES.intencionReserva, { profesionalId: 'pro-clinica', fecha, hora: '16:00' });

    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    render(<ServicioPage />);

    expect(document.querySelector('[data-hora="16:00"]')).not.toHaveClass('activa');
    expect(document.querySelector('[data-solicitar]')).toBeDisabled();
  });
});
