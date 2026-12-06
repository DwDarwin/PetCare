import { describe, expect, it } from 'vitest';
import {
  filtrarProfesionales,
  ordenarProfesionales,
  paginar,
} from '../../js/dominio/servicios/filtros.js';

const profesionales = [
  {
    id: 'pro-1',
    nombre: 'Ana Torres',
    tipoServicio: 'paseos',
    especialidad: 'Paseos y compañía',
    zona: 'Chicó',
    ciudad: 'Bogotá D.C.',
    precio: 30000,
    valoracion: 4.9,
    verificado: true,
    masReservado: true,
    mascotas: ['perros'],
    diasDisponibles: [1, 2, 3, 4, 5],
  },
  {
    id: 'pro-2',
    nombre: 'Clínica Huellas',
    tipoServicio: 'veterinaria',
    especialidad: 'Atención veterinaria',
    zona: 'Usaquén',
    ciudad: 'Bogotá D.C.',
    precio: 20000,
    valoracion: 4.7,
    verificado: true,
    masReservado: false,
    mascotas: ['perros', 'gatos'],
    diasDisponibles: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'pro-3',
    nombre: 'Casa Mimo',
    tipoServicio: 'alojamiento',
    especialidad: 'Alojamiento en familia',
    zona: 'Cedritos',
    ciudad: 'Bogotá D.C.',
    precio: 60000,
    valoracion: 4.5,
    verificado: false,
    masReservado: false,
    mascotas: ['gatos'],
    diasDisponibles: [0, 6],
  },
];

describe('filtrarProfesionales', () => {
  it('devuelve todos sin filtros', () => {
    expect(filtrarProfesionales(profesionales)).toHaveLength(3);
  });

  it('filtra por categoría de servicio', () => {
    const resultado = filtrarProfesionales(profesionales, { categoria: 'veterinaria' });
    expect(resultado.map((item) => item.id)).toEqual(['pro-2']);
  });

  it('filtra por tipo de mascota', () => {
    const resultado = filtrarProfesionales(profesionales, { mascota: 'gatos' });
    expect(resultado.map((item) => item.id)).toEqual(['pro-2', 'pro-3']);
  });

  it('filtra por precio máximo y valoración mínima', () => {
    const resultado = filtrarProfesionales(profesionales, {
      precioMax: 40000,
      valoracionMin: 4.8,
    });
    expect(resultado.map((item) => item.id)).toEqual(['pro-1']);
  });

  it('filtra solo perfiles verificados', () => {
    const resultado = filtrarProfesionales(profesionales, { soloVerificados: true });
    expect(resultado.map((item) => item.id)).toEqual(['pro-1', 'pro-2']);
  });

  it('busca por texto en nombre, zona o especialidad', () => {
    expect(filtrarProfesionales(profesionales, { texto: 'chicó' })).toHaveLength(1);
    expect(filtrarProfesionales(profesionales, { texto: 'VETERINARIA' })).toHaveLength(1);
    expect(filtrarProfesionales(profesionales, { texto: 'inexistente' })).toHaveLength(0);
  });

  it('filtra por día de la semana disponible', () => {
    // 2026-01-05 es lunes (día 1)
    const resultado = filtrarProfesionales(profesionales, { fecha: '2026-01-05' });
    expect(resultado.map((item) => item.id)).toEqual(['pro-1', 'pro-2']);
  });
});

describe('ordenarProfesionales', () => {
  it('prioriza más reservados, luego verificados y valoración', () => {
    const resultado = ordenarProfesionales(profesionales);
    expect(resultado[0].id).toBe('pro-1');
    expect(resultado[1].id).toBe('pro-2');
    expect(resultado[2].id).toBe('pro-3');
  });

  it('no muta el arreglo original', () => {
    const copia = [...profesionales];
    ordenarProfesionales(profesionales);
    expect(profesionales).toEqual(copia);
  });
});

describe('paginar', () => {
  const lista = Array.from({ length: 10 }, (_, indice) => ({ id: indice + 1 }));

  it('pagina una lista y calcula metadatos', () => {
    const resultado = paginar(lista, 1, 4);
    expect(resultado.elementos).toHaveLength(4);
    expect(resultado.paginaActual).toBe(1);
    expect(resultado.totalPaginas).toBe(3);
    expect(resultado.inicio).toBe(1);
    expect(resultado.fin).toBe(4);
  });

  it('ajusta páginas fuera de rango', () => {
    expect(paginar(lista, 99, 4).paginaActual).toBe(3);
    expect(paginar(lista, -2, 4).paginaActual).toBe(1);
  });

  it('maneja listas vacías', () => {
    const resultado = paginar([], 1, 6);
    expect(resultado.elementos).toHaveLength(0);
    expect(resultado.totalPaginas).toBe(1);
    expect(resultado.inicio).toBe(0);
    expect(resultado.fin).toBe(0);
  });
});
