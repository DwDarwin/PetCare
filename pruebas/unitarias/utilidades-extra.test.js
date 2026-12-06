import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  crearElemento,
  debounce,
  escaparHtml,
  establecerHtml,
  establecerTexto,
  mostrar,
  qs,
  qsa,
} from '../../js/utilidades/dom.js';
import {
  finSemana,
  formatearDia,
  formatearMes,
  inicioSemana,
  estaEnSemanaActual,
  sumarDias,
} from '../../js/utilidades/fechas.js';
import {
  enfocarPrimerError,
  limpiarErrorCampo,
  limpiarErrores,
  mostrarErrorCampo,
  obtenerCampo,
  REGEX_CORREO,
} from '../../js/utilidades/validaciones.js';
import {
  formatearDistancia,
  formatearMoneda,
  formatearNumero,
  formatearValoracion,
  obtenerIniciales,
  pluralizar,
  truncar,
} from '../../js/utilidades/formato.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('dom', () => {
  it('selecciona elementos y escapa html', () => {
    document.body.innerHTML = '<div id="raiz" class="caja"><span>Hola</span></div>';

    expect(qs('#raiz')).toBeInstanceOf(HTMLElement);
    expect(qsa('.caja')).toHaveLength(1);
    expect(qs('.no-existe')).toBeNull();
    expect(escaparHtml(`<a href="x">'&</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#039;&amp;&lt;/a&gt;',
    );
    expect(escaparHtml(null)).toBe('');
  });

  it('crea elementos, muestra/oculta y establece contenido', () => {
    const elemento = crearElemento('<p class="saludo">Hola</p>');
    expect(elemento.textContent).toBe('Hola');

    document.body.appendChild(elemento);
    mostrar(elemento, false);
    expect(elemento.hidden).toBe(true);
    mostrar(elemento, true);
    expect(elemento.hidden).toBe(false);
    mostrar(null);

    establecerTexto(elemento, 'Adiós');
    expect(elemento.textContent).toBe('Adiós');
    establecerTexto(null, 'nada');

    establecerHtml(elemento, '<strong>Nuevo</strong>');
    expect(elemento.querySelector('strong')).not.toBeNull();
    establecerHtml(null, '<span>x</span>');
  });

  it('agrupa llamadas con debounce', () => {
    vi.useFakeTimers();
    const funcion = vi.fn();
    const diferida = debounce(funcion, 200);

    diferida('a');
    diferida('b');
    expect(funcion).not.toHaveBeenCalled();

    vi.advanceTimersByTime(199);
    expect(funcion).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(funcion).toHaveBeenCalledTimes(1);
    expect(funcion).toHaveBeenCalledWith('b');
  });
});

describe('formato con entradas extremas', () => {
  it('devuelve valores seguros ante datos inválidos', () => {
    expect(formatearMoneda('no-es-numero')).toBe('$ 0');
    expect(formatearNumero(undefined)).toBe('0');
    expect(formatearValoracion(null)).toBe('0,0');
    expect(formatearDistancia('x')).toBe('');
  });

  it('cubre iniciales, plurales y truncados', () => {
    expect(obtenerIniciales('  Ana   Torres  ')).toBe('AT');
    expect(obtenerIniciales('   ')).toBe('?');
    expect(pluralizar(0, 'día', 'días')).toBe('días');
    expect(truncar('abcdefgh', 4)).toBe('abcd…');
  });
});

describe('fechas adicionales', () => {
  it('calcula el inicio y fin de semana', () => {
    const domingo = new Date(2026, 0, 4, 15, 30);
    const miercoles = new Date(2026, 0, 7, 8, 0);

    expect(inicioSemana(domingo).getDay()).toBe(1);
    expect(inicioSemana(domingo).getDate()).toBe(29);
    expect(inicioSemana(miercoles).getDate()).toBe(5);
    expect(finSemana(miercoles).getDate()).toBe(11);
  });

  it('comprueba si una fecha está en la semana actual', () => {
    const hoy = sumarDias(new Date(), 0);
    const iso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

    expect(estaEnSemanaActual(iso)).toBe(true);
    expect(estaEnSemanaActual('2000-01-01')).toBe(false);
  });

  it('formatea el día y el mes', () => {
    expect(formatearDia('2026-01-05').length).toBeGreaterThan(2);
    expect(formatearMes(new Date(2026, 0, 5))).toMatch(/^[A-ZÁÉÍÓÚ]/);
  });
});

describe('validaciones de campos', () => {
  function crearCampo() {
    document.body.innerHTML = `
      <form>
        <div class="campo">
          <input class="campo__control" type="text">
          <span data-error></span>
        </div>
      </form>
    `;
    return document.querySelector('.campo');
  }

  it('marca y limpia errores de un campo', () => {
    const campo = crearCampo();
    const control = campo.querySelector('.campo__control');

    mostrarErrorCampo(campo, 'Este campo es obligatorio');
    expect(campo.classList.contains('campo--error')).toBe(true);
    expect(campo.querySelector('[data-error]').textContent).toBe('Este campo es obligatorio');
    expect(control.getAttribute('aria-invalid')).toBe('true');

    limpiarErrorCampo(campo);
    expect(campo.classList.contains('campo--error')).toBe(false);
    expect(campo.querySelector('[data-error]').textContent).toBe('');
    expect(control.hasAttribute('aria-invalid')).toBe(false);

    mostrarErrorCampo(null, 'nada');
    limpiarErrorCampo(null);
  });

  it('limpia todos los errores y enfoca el primero', () => {
    const campo = crearCampo();
    const formulario = document.querySelector('form');
    mostrarErrorCampo(campo, 'Error');

    limpiarErrores(formulario);
    expect(formulario.querySelector('.campo--error')).toBeNull();

    mostrarErrorCampo(campo, 'Error');
    enfocarPrimerError(formulario);
    expect(document.activeElement).toBe(campo.querySelector('.campo__control'));
    expect(obtenerCampo(campo.querySelector('.campo__control'))).toBe(campo);
    expect(obtenerCampo(null)).toBeNull();
    expect(REGEX_CORREO.test('a@b.co')).toBe(true);
  });
});
