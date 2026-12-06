import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { actualizar, restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import ProfesionalesPage from '../../src/paginas/ProfesionalesPage.jsx';

function tarjetas() {
  return document.querySelectorAll('#rejilla-resultados .tarjeta-profesional');
}

function profesionalExtra(id, nombre) {
  return {
    id,
    nombre,
    tipoServicio: 'paseos',
    especialidad: 'Paseos y compañía',
    descripcion: 'Profesional de prueba para la paginación.',
    ciudad: 'Bogotá D.C.',
    zona: 'Centro',
    distanciaKm: 1,
    precio: 30000,
    unidadPrecio: 'paseo',
    valoracion: 4.5,
    opiniones: 10,
    verificado: true,
    masReservado: false,
    imagen: '/assets/img/sin-imagen.svg',
    anosExperiencia: 1,
    disponibilidad: 'Lunes a viernes · 09:00 a 18:00',
    diasDisponibles: [1, 2, 3, 4, 5],
    mascotas: ['perros'],
    incluye: [],
    servicios: [{ nombre: 'Paseo individual · 60 min', precio: 30000, duracion: '60 min' }],
  };
}

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
  window.history.replaceState({}, '', '/profesionales.html');
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('página de profesionales', () => {
  it('muestra el catálogo y filtra por categoría, mascota y precio', () => {
    render(<ProfesionalesPage />);

    expect(screen.getByText('El cuidado ideal está más cerca.')).toBeInTheDocument();
    expect(document.querySelectorAll('#categorias-listado [data-categoria]')).toHaveLength(7);
    expect(tarjetas()).toHaveLength(6);
    expect(screen.getByText(/6 profesionales en Bogotá D.C./)).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1–6 de 6/)).toBeInTheDocument();
    expect(screen.getAllByText(/\$ 20\.000/).length).toBeGreaterThan(0);

    fireEvent.click(document.querySelector('[data-categoria="veterinaria"]'));
    expect(tarjetas()).toHaveLength(1);
    expect(screen.getByText('Clínica Huellas')).toBeInTheDocument();
    expect(window.location.search).toContain('servicio=veterinaria');

    fireEvent.click(document.querySelector('[data-categoria="todos"]'));
    expect(tarjetas()).toHaveLength(6);

    fireEvent.click(screen.getByLabelText('Gatos'));
    expect(tarjetas()).toHaveLength(4);

    fireEvent.change(screen.getByLabelText('Precio máximo'), { target: { value: '25000' } });
    expect(tarjetas()).toHaveLength(2);
    expect(screen.getAllByText(/\$ 20\.000/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByLabelText('4 estrellas o más'));
    expect(tarjetas()).toHaveLength(2);

    fireEvent.click(screen.getByLabelText('Solo perfiles verificados'));
    expect(tarjetas()).toHaveLength(2);

    fireEvent.click(screen.getByLabelText('Acepta nuevas reservas'));
    expect(tarjetas()).toHaveLength(2);

    fireEvent.click(document.querySelector('[data-limpiar-filtros]'));
    expect(tarjetas()).toHaveLength(6);
  });

  it('busca por zona, muestra el estado vacío y permite vaciar los filtros', () => {
    render(<ProfesionalesPage />);

    fireEvent.change(document.getElementById('buscar-ubicacion'), { target: { value: 'Chicó' } });
    fireEvent.submit(document.querySelector('[data-buscador]'));

    expect(tarjetas()).toHaveLength(1);
    expect(screen.getByText('Ana Torres')).toBeInTheDocument();
    expect(window.location.search).toContain('ubicacion=Chic%C3%B3');

    fireEvent.change(document.getElementById('buscar-ubicacion'), {
      target: { value: 'Zona inexistente' },
    });
    fireEvent.submit(document.querySelector('[data-buscador]'));

    expect(tarjetas()).toHaveLength(0);
    expect(screen.getByText('No encontramos profesionales con esos filtros.')).toBeInTheDocument();

    fireEvent.click(document.querySelector('[data-vaciar]'));
    expect(tarjetas()).toHaveLength(6);
  });

  it('parte de los filtros de la URL y pagina los resultados', () => {
    window.history.replaceState({}, '', '/profesionales.html?servicio=veterinaria');
    render(<ProfesionalesPage />);
    expect(tarjetas()).toHaveLength(1);
    expect(document.getElementById('buscar-servicio')).toHaveValue('veterinaria');

    actualizar((estado) => {
      estado.profesionales.push(profesionalExtra('pro-extra-1', 'Extra Uno'));
      estado.profesionales.push(profesionalExtra('pro-extra-2', 'Extra Dos'));
    });
    window.history.replaceState({}, '', '/profesionales.html');
    document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
    render(<ProfesionalesPage />);

    expect(tarjetas()).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: 'Página 2' }));

    expect(tarjetas()).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Página 2' })).toHaveClass('activo');
    expect(window.location.search).toContain('pagina=2');

    fireEvent.click(screen.getByRole('button', { name: 'Página anterior' }));
    expect(tarjetas()).toHaveLength(6);
    expect(window.location.search).not.toContain('pagina=2');
  });
});
