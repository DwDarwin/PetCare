import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { actualizar, restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion } from '../../js/nucleo/sesion.js';
import { construirUrlBusqueda } from '../../src/utilidades/busqueda.js';
import Buscador from '../../src/componentes/secciones/Buscador.jsx';
import InicioPage from '../../src/paginas/InicioPage.jsx';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  document.body.dataset.pagina = 'inicio';
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
  delete document.body.dataset.pagina;
});

describe('construirUrlBusqueda', () => {
  it('devuelve el catálogo sin filtros', () => {
    expect(construirUrlBusqueda()).toBe('/profesionales.html');
    expect(construirUrlBusqueda({})).toBe('/profesionales.html');
  });

  it('agrega solo los filtros presentes', () => {
    expect(construirUrlBusqueda({ servicio: 'paseos' })).toBe(
      '/profesionales.html?servicio=paseos',
    );
    expect(construirUrlBusqueda({ ubicacion: 'Bogotá D.C.' })).toBe(
      '/profesionales.html?ubicacion=Bogot%C3%A1+D.C.',
    );
    expect(construirUrlBusqueda({ servicio: 'veterinaria', ubicacion: 'Usaquén' })).toBe(
      '/profesionales.html?servicio=veterinaria&ubicacion=Usaqu%C3%A9n',
    );
    expect(
      construirUrlBusqueda({ servicio: 'paseos', ubicacion: 'Chicó', fecha: '2026-01-05' }),
    ).toBe('/profesionales.html?servicio=paseos&ubicacion=Chic%C3%B3&fecha=2026-01-05');
  });
});

describe('buscador React', () => {
  it('renderiza la variante de inicio y delega la búsqueda', () => {
    const alBuscar = vi.fn();
    render(<Buscador variante="inicio" alBuscar={alBuscar} />);

    expect(screen.getByLabelText('¿Qué necesita tu mascota?')).toBeInTheDocument();
    expect(screen.getByLabelText('¿Dónde estás?')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Todos los servicios' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(7);

    fireEvent.change(screen.getByLabelText('¿Qué necesita tu mascota?'), {
      target: { value: 'veterinaria' },
    });
    fireEvent.change(screen.getByLabelText('¿Dónde estás?'), {
      target: { value: '  Usaquén  ' },
    });
    fireEvent.submit(screen.getByRole('button', { name: /Buscar cuidado/ }).closest('form'));

    expect(alBuscar).toHaveBeenCalledWith({
      servicio: 'veterinaria',
      ubicacion: 'Usaquén',
      fecha: '',
    });
  });

  it('renderiza la variante de catálogo', () => {
    render(<Buscador variante="listado" />);

    expect(screen.getByLabelText('Servicio')).toBeInTheDocument();
    expect(screen.getByLabelText('Ubicación')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Buscar profesionales/ })).toBeInTheDocument();
    expect(screen.getByText('Tu próximo buen día')).toBeInTheDocument();
  });

  it('navega cuando no recibe callback', () => {
    navegacion = interceptarNavegacion();
    render(<Buscador variante="inicio" />);

    fireEvent.change(screen.getByLabelText('¿Qué necesita tu mascota?'), {
      target: { value: 'alojamiento' },
    });
    fireEvent.change(screen.getByLabelText('¿Dónde estás?'), {
      target: { value: 'Cedritos' },
    });
    fireEvent.submit(screen.getByRole('button', { name: /Buscar cuidado/ }).closest('form'));

    expect(navegacion.assign).toHaveBeenCalledWith(
      '/profesionales.html?servicio=alojamiento&ubicacion=Cedritos',
    );
  });

  it('marca el selector como vacío cuando no hay servicio', () => {
    render(<Buscador variante="inicio" />);
    expect(screen.getByLabelText('¿Qué necesita tu mascota?')).toHaveClass(
      'buscador__control--vacio',
    );

    fireEvent.change(screen.getByLabelText('¿Qué necesita tu mascota?'), {
      target: { value: 'paseos' },
    });
    expect(screen.getByLabelText('¿Qué necesita tu mascota?')).not.toHaveClass(
      'buscador__control--vacio',
    );
  });
});

describe('página de inicio React', () => {
  it('pinta el hero, servicios, destacados y testimonios', () => {
    render(<InicioPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Ellos son familia/ }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('#rejilla-servicios .tarjeta-servicio')).toHaveLength(6);
    expect(document.querySelectorAll('#rejilla-destacados .tarjeta-profesional')).toHaveLength(3);
    expect(document.querySelectorAll('#rejilla-testimonios .testimonio')).toHaveLength(3);
    expect(screen.getByText('2.400+')).toBeInTheDocument();
    expect(screen.getByText('320+')).toBeInTheDocument();
  });

  it('incluye las preguntas frecuentes accesibles', () => {
    render(<InicioPage />);

    expect(screen.getByRole('button', { name: '¿Cómo se verifican los profesionales?' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('button', { name: '¿Puedo conocer a la persona antes de reservar?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(document.querySelectorAll('.accordion-item')).toHaveLength(4);
  });

  it('envía el buscador al catálogo con los filtros', () => {
    navegacion = interceptarNavegacion();
    render(<InicioPage />);

    fireEvent.change(screen.getByLabelText('¿Qué necesita tu mascota?'), {
      target: { value: 'veterinaria' },
    });
    fireEvent.change(screen.getByLabelText('¿Dónde estás?'), {
      target: { value: 'Usaquén' },
    });
    fireEvent.submit(screen.getByRole('button', { name: /Buscar cuidado/ }).closest('form'));

    expect(navegacion.assign).toHaveBeenCalledWith(
      '/profesionales.html?servicio=veterinaria&ubicacion=Usaqu%C3%A9n',
    );
  });

  it('pide iniciar sesión al guardar un favorito como visita', () => {
    vi.useFakeTimers();
    navegacion = interceptarNavegacion({ pathname: '/inicio.html', search: '' });
    render(<InicioPage />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Guardar en favoritos' })[0]);
    expect(document.body.textContent).toContain('Inicia sesión para guardar tus favoritos.');
    vi.runAllTimers();
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
  });

  it('alterna favoritos con una familia autenticada', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    render(<InicioPage />);

    const boton = screen.getAllByRole('button', { name: 'Quitar de favoritos' })[0];
    expect(boton).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(boton);
    expect(screen.getAllByRole('button', { name: 'Guardar en favoritos' }).length).toBeGreaterThan(0);
    expect(document.body.textContent).toContain('Eliminado de tus favoritos.');
  });

  it('tolera un estado sin reseñas', () => {
    actualizar((estado) => {
      estado.resenas = undefined;
    });

    render(<InicioPage />);
    expect(document.querySelectorAll('#rejilla-testimonios .testimonio')).toHaveLength(0);
  });
});
