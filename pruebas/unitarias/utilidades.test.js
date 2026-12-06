import { describe, expect, it } from 'vitest';
import {
  formatearDistancia,
  formatearMoneda,
  formatearNumero,
  formatearValoracion,
  obtenerIniciales,
  pluralizar,
  truncar,
} from '../../js/utilidades/formato.js';
import {
  aFecha,
  aISO,
  combinarFechaHora,
  esHoy,
  formatearFecha,
  formatearFechaLarga,
  generarProximosDias,
  hoyISO,
  sumarDiasISO,
} from '../../js/utilidades/fechas.js';
import {
  esCorreoValido,
  validarConfirmacion,
  validarContrasena,
  validarRequerido,
} from '../../js/utilidades/validaciones.js';

describe('formato', () => {
  it('formatea moneda en pesos colombianos', () => {
    expect(formatearMoneda(30000)).toBe('$ 30.000');
    expect(formatearMoneda('45000')).toBe('$ 45.000');
    expect(formatearMoneda(0)).toBe('$ 0');
  });

  it('formatea números y valoraciones', () => {
    expect(formatearNumero(2400)).toBe('2.400');
    expect(formatearValoracion(4.9)).toBe('4,9');
    expect(formatearValoracion(5)).toBe('5,0');
  });

  it('formatea distancias con una decimal', () => {
    expect(formatearDistancia(1.2)).toBe('a 1,2 km');
    expect(formatearDistancia(3)).toBe('a 3,0 km');
  });

  it('obtiene iniciales de un nombre', () => {
    expect(obtenerIniciales('Ana Torres')).toBe('AT');
    expect(obtenerIniciales('Lucía')).toBe('LU');
    expect(obtenerIniciales('')).toBe('?');
  });

  it('pluraliza y trunca textos', () => {
    expect(pluralizar(1, 'reserva', 'reservas')).toBe('reserva');
    expect(pluralizar(3, 'reserva', 'reservas')).toBe('reservas');
    expect(truncar('abcdef', 3)).toBe('abc…');
    expect(truncar('abc', 10)).toBe('abc');
  });
});

describe('fechas', () => {
  it('convierte fechas a ISO y de vuelta', () => {
    expect(aISO(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(aISO(aFecha('2026-01-05'))).toBe('2026-01-05');
  });

  it('suma días conservando el formato ISO', () => {
    expect(sumarDiasISO('2026-01-30', 3)).toBe('2026-02-02');
    expect(sumarDiasISO('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('reconoce el día de hoy', () => {
    expect(esHoy(hoyISO())).toBe(true);
    expect(esHoy('2000-01-01')).toBe(false);
  });

  it('formatea fechas legibles en español', () => {
    expect(formatearFecha('2026-01-05')).toMatch(/5/);
    expect(formatearFechaLarga('2026-01-05')).toMatch(/^[A-ZÁÉÍÓÚ]/);
  });

  it('genera los próximos días con día y número', () => {
    const dias = generarProximosDias(3, new Date(2026, 0, 5));
    expect(dias).toHaveLength(3);
    expect(dias[0].iso).toBe('2026-01-05');
    expect(dias[2].iso).toBe('2026-01-07');
    expect(dias[0].diaNumero).toBe('05');
  });

  it('combina fecha y hora en un objeto Date', () => {
    const fecha = combinarFechaHora('2026-01-05', '10:30');
    expect(fecha.getHours()).toBe(10);
    expect(fecha.getMinutes()).toBe(30);
  });
});

describe('validaciones', () => {
  it('valida correos electrónicos', () => {
    expect(esCorreoValido('lucia@petcare.com')).toBe(true);
    expect(esCorreoValido(' lucia@petcare.com ')).toBe(true);
    expect(esCorreoValido('luciapetcare.com')).toBe(false);
    expect(esCorreoValido('lucia@petcare')).toBe(false);
  });

  it('exige contraseñas seguras', () => {
    expect(validarContrasena('Petcare123!').valida).toBe(true);

    const debil = validarContrasena('abc');
    expect(debil.valida).toBe(false);
    expect(debil.errores).toHaveLength(4);
  });

  it('compara contraseña y confirmación', () => {
    expect(validarConfirmacion('Petcare123!', 'Petcare123!')).toBe(true);
    expect(validarConfirmacion('Petcare123!', 'otra')).toBe(false);
  });

  it('valida campos requeridos', () => {
    expect(validarRequerido('  hola ')).toBe(true);
    expect(validarRequerido('   ')).toBe(false);
    expect(validarRequerido(null)).toBe(false);
  });
});
