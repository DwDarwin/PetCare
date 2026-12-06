import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion, obtenerSesion } from '../../js/nucleo/sesion.js';
import { obtenerProfesionalPorId } from '../../js/datos/repositorios/profesionales.repositorio.js';
import HuellaIcono from '../../src/componentes/ui/HuellaIcono.jsx';
import Valoracion from '../../src/componentes/ui/Valoracion.jsx';
import TarjetaServicio from '../../src/componentes/secciones/TarjetaServicio.jsx';
import Testimonio from '../../src/componentes/secciones/Testimonio.jsx';
import TarjetaProfesional from '../../src/componentes/secciones/TarjetaProfesional.jsx';
import Navbar from '../../src/componentes/layout/Navbar.jsx';
import Footer from '../../src/componentes/layout/Footer.jsx';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  document.body.dataset.pagina = 'profesionales';
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
  delete document.body.dataset.pagina;
});

describe('componentes de interfaz', () => {
  it('dibuja el icono de huella', () => {
    const { container } = render(<HuellaIcono />);
    const svg = container.querySelector('svg');

    expect(svg).not.toBeNull();
    expect(svg.getAttribute('width')).toBe('18');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('muestra la valoración con estrellas y opiniones', () => {
    render(<Valoracion valor={4.6} opiniones={12} />);

    expect(screen.getByText('4,6 · 12 opiniones')).toBeInTheDocument();
    expect(document.querySelectorAll('.bi-star-fill')).toHaveLength(5);
  });

  it('muestra la valoración sin número de opiniones', () => {
    render(<Valoracion valor={3.2} />);
    expect(screen.getByText('3,2')).toBeInTheDocument();
    expect(document.querySelectorAll('.bi-star-fill')).toHaveLength(3);
  });

  it('muestra un testimonio', () => {
    render(
      <Testimonio
        resena={{
          id: 'r1',
          autor: 'Lucía',
          detalle: 'Familia de Milo',
          texto: 'Una experiencia increíble.',
          valoracion: 5,
        }}
      />,
    );

    expect(screen.getByText('Una experiencia increíble.')).toBeInTheDocument();
    expect(screen.getByText('Lucía')).toBeInTheDocument();
    expect(screen.getByText('Familia de Milo')).toBeInTheDocument();
    expect(document.querySelectorAll('.bi-star-fill')).toHaveLength(5);
  });

  it('enlaza la tarjeta de servicio con el catálogo', () => {
    render(
      <TarjetaServicio
        servicio={{
          id: 'paseos',
          nombre: 'Paseos',
          resumen: 'Su dosis de aire libre',
          icono: 'bi-person-walking',
        }}
      />,
    );

    const enlace = screen.getByRole('link', { name: /Paseos/ });
    expect(enlace).toHaveAttribute('href', '/profesionales.html?servicio=paseos');
    expect(screen.getByText('Su dosis de aire libre')).toBeInTheDocument();
  });
});

describe('tarjeta profesional React', () => {
  it('pinta datos y ofrece guardar en favoritos', () => {
    render(<TarjetaProfesional profesional={obtenerProfesionalPorId('pro-ana')} />);

    expect(screen.getByText('Ana Torres')).toBeInTheDocument();
    expect(screen.getByText(/Chicó/)).toBeInTheDocument();
    expect(screen.getByText('Más reservada')).toBeInTheDocument();
    expect(screen.getByText('Verificado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar en favoritos' })).toBeInTheDocument();
  });

  it('alterna el favorito en una cuenta de familia', () => {
    iniciarSesion('carlos@petcare.com', 'Petcare123!');
    render(<TarjetaProfesional profesional={obtenerProfesionalPorId('pro-ana')} />);

    const boton = screen.getByRole('button', { name: 'Guardar en favoritos' });
    fireEvent.click(boton);

    expect(screen.getByRole('button', { name: 'Quitar de favoritos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.body.textContent).toContain('Guardado en tus favoritos.');
  });

  it('avisa a las visitas y cuentas profesionales', () => {
    vi.useFakeTimers();
    navegacion = interceptarNavegacion({ pathname: '/profesionales.html', search: '' });
    const { unmount } = render(
      <TarjetaProfesional profesional={obtenerProfesionalPorId('pro-ana')} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en favoritos' }));
    expect(document.body.textContent).toContain('Inicia sesión para guardar tus favoritos.');
    vi.runAllTimers();
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
    unmount();

    iniciarSesion('ana@petcare.com', 'Petcare123!');
    render(<TarjetaProfesional profesional={obtenerProfesionalPorId('pro-ana')} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar en favoritos' }));
    expect(document.body.textContent).toContain(
      'Solo las cuentas de familia pueden guardar favoritos.',
    );
  });

  it('omite insignias cuando no aplican', () => {
    render(<TarjetaProfesional profesional={obtenerProfesionalPorId('pro-clinica')} />);
    expect(screen.queryByText('Más reservada')).not.toBeInTheDocument();
    expect(screen.getByText('Verificado')).toBeInTheDocument();
  });
});

describe('navbar React', () => {
  it('muestra la navegación pública y marca la página activa', () => {
    render(<Navbar />);

    expect(screen.getAllByRole('link', { name: 'Catálogo' })[0]).toHaveClass('activo');
    expect(screen.getAllByRole('link', { name: 'Iniciar sesión' })[0]).toHaveAttribute(
      'href',
      '/acceso.html',
    );
    expect(screen.getAllByRole('link', { name: 'Encontrar cuidado' })).not.toHaveLength(0);
  });

  it('muestra el panel de la familia y permite cerrar sesión', () => {
    vi.useFakeTimers();
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    render(<Navbar />);

    expect(screen.getAllByRole('link', { name: 'Mi panel' })[0]).toHaveAttribute(
      'href',
      '/panel-familia.html',
    );
    expect(screen.getByText('LM')).toBeInTheDocument();

    const cerrar = screen.getAllByRole('button', { name: /Cerrar sesión/ })[0];
    fireEvent.click(cerrar);

    expect(obtenerSesion()).toBeNull();
    expect(document.body.textContent).toContain('Sesión cerrada. Hasta pronto.');
  });

  it('lleva al panel profesional cuando la sesión es profesional', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    render(<Navbar />);

    expect(screen.getAllByRole('link', { name: 'Mi panel' })[0]).toHaveAttribute(
      'href',
      '/panel-profesional.html',
    );
  });
});

describe('footer React', () => {
  it('muestra los enlaces de contacto y servicios', () => {
    render(<Footer />);

    expect(screen.getByRole('link', { name: 'servicioalcliente@petcare.com' })).toHaveAttribute(
      'href',
      'mailto:servicioalcliente@petcare.com',
    );
    expect(screen.getByRole('link', { name: 'Paseos y compañía' })).toHaveAttribute(
      'href',
      '/profesionales.html?servicio=paseos',
    );
    expect(screen.getByText(/Un producto con huella colombiana/)).toBeInTheDocument();
  });
});
