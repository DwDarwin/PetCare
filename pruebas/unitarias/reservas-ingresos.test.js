import { describe, expect, it } from 'vitest';
import {
  calcularTotal,
  crearReservaDemo,
  etiquetaEstado,
  ordenarReservas,
  puedeCancelar,
} from '../../js/dominio/servicios/reservas.js';
import {
  calcularComision,
  calcularIngresosMes,
  calcularIngresosSemana,
  calcularNeto,
  calcularReservasSemana,
} from '../../js/dominio/servicios/ingresos.js';
import { hoyISO, sumarDiasISO } from '../../js/utilidades/fechas.js';

describe('reservas', () => {
  it('crea una reserva pendiente con los datos recibidos', () => {
    const reserva = crearReservaDemo({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha: '2026-01-10',
      hora: '10:00',
      precio: 30000,
    });

    expect(reserva.estado).toBe('pendiente');
    expect(reserva.precio).toBe(30000);
    expect(reserva.id).toMatch(/^res-/);
    expect(reserva.notas).toBe('');
  });

  it('calcula el total de una lista de reservas', () => {
    expect(calcularTotal([{ precio: 30000 }, { precio: 20000 }, {}])).toBe(50000);
    expect(calcularTotal([])).toBe(0);
  });

  it('ordena reservas por fecha y hora', () => {
    const reservas = [
      { id: 'b', fecha: '2026-01-10', hora: '11:00' },
      { id: 'a', fecha: '2026-01-09', hora: '09:00' },
      { id: 'c', fecha: '2026-01-10', hora: '08:00' },
    ];
    expect(ordenarReservas(reservas).map((reserva) => reserva.id)).toEqual(['a', 'c', 'b']);
  });

  it('devuelve la etiqueta de cada estado', () => {
    expect(etiquetaEstado('confirmada').texto).toBe('Confirmada');
    expect(etiquetaEstado('cancelada').texto).toBe('Cancelada');
    expect(etiquetaEstado('desconocido').texto).toBe('Pendiente');
  });

  it('solo permite cancelar reservas pendientes o confirmadas', () => {
    expect(puedeCancelar({ estado: 'pendiente' })).toBe(true);
    expect(puedeCancelar({ estado: 'confirmada' })).toBe(true);
    expect(puedeCancelar({ estado: 'completada' })).toBe(false);
    expect(puedeCancelar({ estado: 'cancelada' })).toBe(false);
  });
});

describe('ingresos', () => {
  const hoy = hoyISO();
  const reservas = [
    { profesionalId: 'pro-ana', fecha: hoy, precio: 30000, estado: 'completada' },
    { profesionalId: 'pro-ana', fecha: hoy, precio: 45000, estado: 'confirmada' },
    { profesionalId: 'pro-ana', fecha: hoy, precio: 20000, estado: 'cancelada' },
    { profesionalId: 'pro-otro', fecha: hoy, precio: 99000, estado: 'completada' },
    { profesionalId: 'pro-ana', fecha: sumarDiasISO(hoy, -40), precio: 50000, estado: 'completada' },
  ];

  it('cuenta reservas de la semana sin canceladas', () => {
    expect(calcularReservasSemana(reservas, 'pro-ana')).toBe(2);
  });

  it('suma ingresos semanales solo de reservas completadas', () => {
    expect(calcularIngresosSemana(reservas, 'pro-ana')).toBe(30000);
  });

  it('suma ingresos del mes excluyendo canceladas', () => {
    const mesActual = reservas
      .filter(
        (reserva) =>
          reserva.profesionalId === 'pro-ana' &&
          reserva.estado !== 'cancelada' &&
          reserva.fecha.startsWith(hoy.slice(0, 7)),
      )
      .reduce((total, reserva) => total + reserva.precio, 0);

    expect(calcularIngresosMes(reservas, 'pro-ana', hoy)).toBe(mesActual);
  });

  it('calcula comisión y neto con porcentaje por defecto', () => {
    expect(calcularComision(100000)).toBe(20000);
    expect(calcularNeto(100000)).toBe(80000);
    expect(calcularComision(100000, 0.1)).toBe(10000);
    expect(calcularNeto(100000, 0.1)).toBe(90000);
  });
});
