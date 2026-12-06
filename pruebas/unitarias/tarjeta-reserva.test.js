import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLAVES, RUTAS } from '../../js/config.js';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { leer, limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion, registrarUsuario, usuarioActual } from '../../js/nucleo/sesion.js';
import { obtenerProfesionalPorId } from '../../js/datos/repositorios/profesionales.repositorio.js';
import {
  crearReserva,
  obtenerReservasDeFamilia,
} from '../../js/datos/repositorios/reservas.repositorio.js';
import { renderizarTarjetaReserva } from '../../js/componentes/secciones/tarjeta-reserva.js';
import { generarProximosDias } from '../../js/utilidades/fechas.js';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

const profesional = () => obtenerProfesionalPorId('pro-ana');
let navegacion = null;
let contenedor = null;

function fechaSemanaSiguiente() {
  return generarProximosDias(4, new Date(2026, 5, 17))[0].iso;
}

function prepararSemanaSiguiente(contenedor) {
  contenedor.querySelector('[data-semana="1"]').click();
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '';
  contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('tarjeta de reserva', () => {
  it('guarda la intención y pide iniciar sesión a una visita', () => {
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });
    renderizarTarjetaReserva(contenedor, profesional());

    expect(contenedor.textContent).toContain('Solicita este paseo');
    expect(contenedor.textContent).toContain('Inicia sesión como familia para elegir a tu mascota.');
    expect(contenedor.textContent).toContain('Sin seleccionar');

    prepararSemanaSiguiente(contenedor);
    let dias = contenedor.querySelectorAll('[data-dia]');
    const fechaElegida = dias[1].dataset.dia;
    dias[1].click();
    dias = contenedor.querySelectorAll('[data-dia]');
    expect(dias[1].classList.contains('activo')).toBe(true);

    contenedor.querySelector('[data-hora="10:00"]').click();
    const solicitar = contenedor.querySelector('[data-solicitar]');
    expect(solicitar.disabled).toBe(false);
    solicitar.click();

    expect(leer(CLAVES.intencionReserva)).toEqual({
      profesionalId: 'pro-ana',
      fecha: fechaElegida,
      hora: '10:00',
    });
    expect(document.body.textContent).toContain('Inicia sesión para completar tu reserva.');

    vi.runAllTimers();
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
  });

  it('crea la reserva para una familia y permite cambiar de mascota', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    navegacion = interceptarNavegacion();
    renderizarTarjetaReserva(contenedor, profesional());

    const selector = contenedor.querySelector('[data-mascota]');
    expect(selector.options).toHaveLength(2);
    selector.value = 'mas-nala';
    selector.dispatchEvent(new Event('change'));
    expect(contenedor.textContent).toContain('Nala');

    prepararSemanaSiguiente(contenedor);
    contenedor.querySelector('[data-hora="11:00"]').click();
    contenedor.querySelector('[data-solicitar]').click();

    const reservas = obtenerReservasDeFamilia('usr-lucia');
    const creada = reservas.at(-1);
    expect(creada.mascotaId).toBe('mas-nala');
    expect(creada.hora).toBe('11:00');
    expect(creada.estado).toBe('pendiente');
    expect(document.body.textContent).toContain('¡Solicitud enviada!');

    vi.runAllTimers();
    expect(navegacion.destino.href).toBe(RUTAS.panelFamilia);
  });

  it('avisa a las cuentas que no son de familia', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    renderizarTarjetaReserva(contenedor, profesional());

    prepararSemanaSiguiente(contenedor);
    contenedor.querySelector('[data-hora="09:00"]').click();
    contenedor.querySelector('[data-solicitar]').click();

    expect(document.body.textContent).toContain(
      'Solo las cuentas de familia pueden solicitar servicios.',
    );
  });

  it('exige una mascota cuando la familia no tiene ninguna', () => {
    registrarUsuario({
      nombre: 'Sin Mascotas',
      correo: 'sinmascotas@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'familia',
    });
    expect(usuarioActual().rol).toBe('familia');

    renderizarTarjetaReserva(contenedor, profesional());
    expect(contenedor.textContent).toContain('Inicia sesión como familia para elegir a tu mascota.');

    prepararSemanaSiguiente(contenedor);
    contenedor.querySelector('[data-hora="09:00"]').click();
    contenedor.querySelector('[data-solicitar]').click();

    expect(document.body.textContent).toContain('Selecciona una mascota para continuar.');
  });

  it('exige elegir un horario aunque se fuerce el clic', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    renderizarTarjetaReserva(contenedor, profesional());

    prepararSemanaSiguiente(contenedor);
    const solicitar = contenedor.querySelector('[data-solicitar]');
    expect(solicitar.disabled).toBe(true);
    solicitar.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(document.body.textContent).toContain('Selecciona un horario disponible.');
  });

  it('deshabilita horas ocupadas y horas ya pasadas', () => {
    const fecha = fechaSemanaSiguiente();
    crearReserva({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha,
      hora: '09:00',
      precio: 30000,
    });

    renderizarTarjetaReserva(contenedor, profesional());
    prepararSemanaSiguiente(contenedor);
    expect(contenedor.querySelector('[data-hora="09:00"]').disabled).toBe(true);
    expect(contenedor.querySelector('[data-hora="10:00"]').disabled).toBe(false);

    vi.setSystemTime(new Date(2026, 5, 10, 12, 0, 0));
    const hoy = document.createElement('div');
    document.body.appendChild(hoy);
    renderizarTarjetaReserva(hoy, profesional());

    expect(hoy.querySelector('[data-hora="09:00"]').disabled).toBe(true);
    expect(hoy.querySelector('[data-hora="11:00"]').disabled).toBe(true);
    expect(hoy.querySelector('[data-hora="17:00"]').disabled).toBe(false);
  });

  it('respeta una intención previa con fecha y hora', () => {
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    renderizarTarjetaReserva(contenedor, profesional(), {
      intencion: { fecha: '2026-06-11', hora: '16:00' },
    });

    expect(contenedor.textContent).toContain('16:00');
    expect(contenedor.querySelector('[data-solicitar]').disabled).toBe(false);
  });

  it('ignora contenedores nulos', () => {
    expect(() => renderizarTarjetaReserva(null, profesional())).not.toThrow();
  });
});
