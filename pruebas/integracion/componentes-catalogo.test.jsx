import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLAVES } from '../../js/config.js';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { leer, limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion, registrarUsuario } from '../../js/nucleo/sesion.js';
import { obtenerProfesionalPorId } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { obtenerReservasDeFamilia } from '../../js/datos/repositorios/reservas.repositorio.js';
import { crearReserva } from '../../js/datos/repositorios/reservas.repositorio.js';
import PanelFiltros from '../../src/componentes/secciones/PanelFiltros.jsx';
import TarjetaReserva from '../../src/componentes/secciones/TarjetaReserva.jsx';
import { generarProximosDias } from '../../js/utilidades/fechas.js';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

const filtrosBase = {
  texto: '',
  categoria: 'todos',
  mascota: 'todos',
  precioMax: 70000,
  fecha: '',
  valoracionMin: 0,
  soloVerificados: false,
  soloDisponibles: false,
  pagina: 1,
};

const profesional = () => obtenerProfesionalPorId('pro-ana');
let navegacion = null;

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '<div id="contenedor-notificaciones" aria-live="polite"></div>';
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('PanelFiltros React', () => {
  it('emite los cambios de cada control', () => {
    const alCambiar = vi.fn();
    const alLimpiar = vi.fn();
    render(<PanelFiltros filtros={filtrosBase} alCambiar={alCambiar} alLimpiar={alLimpiar} />);

    expect(screen.getByText('$ 70.000')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Gatos'));
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ mascota: 'gatos', pagina: 1 }));

    fireEvent.change(screen.getByLabelText('Precio máximo'), { target: { value: '50000' } });
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ precioMax: 50000 }));

    fireEvent.change(screen.getByLabelText('Fecha de disponibilidad'), {
      target: { value: '2026-01-05' },
    });
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ fecha: '2026-01-05' }));

    fireEvent.click(screen.getByLabelText('4 estrellas o más'));
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ valoracionMin: 4 }));

    fireEvent.click(screen.getByLabelText('Solo perfiles verificados'));
    expect(alCambiar).toHaveBeenLastCalledWith(
      expect.objectContaining({ soloVerificados: true }),
    );

    fireEvent.click(screen.getByLabelText('Acepta nuevas reservas'));
    expect(alCambiar).toHaveBeenLastCalledWith(
      expect.objectContaining({ soloDisponibles: true }),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(alLimpiar).toHaveBeenCalled();
  });

  it('refleja los filtros activos y usa el precio por defecto', () => {
    const alCambiar = vi.fn();
    render(
      <PanelFiltros
        filtros={{
          ...filtrosBase,
          mascota: 'perros',
          precioMax: 0,
          fecha: '2026-02-10',
          valoracionMin: 4,
          soloVerificados: true,
          soloDisponibles: true,
        }}
        alCambiar={alCambiar}
        alLimpiar={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Perros')).toBeChecked();
    expect(screen.getByLabelText('4 estrellas o más')).toBeChecked();
    expect(screen.getByLabelText('Solo perfiles verificados')).toBeChecked();
    expect(screen.getByLabelText('Acepta nuevas reservas')).toBeChecked();
    expect(screen.getByLabelText('Fecha de disponibilidad')).toHaveValue('2026-02-10');
    expect(screen.getByText('$ 70.000')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Todas'));
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ mascota: 'todos' }));
  });
});

describe('TarjetaReserva React', () => {
  it('guarda la intención y pide iniciar sesión a una visita', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
    navegacion = interceptarNavegacion({ pathname: '/servicio.html', search: '?id=pro-ana' });

    const { container } = render(<TarjetaReserva profesional={profesional()} />);

    expect(container.textContent).toContain('Solicita este paseo');
    expect(container.textContent).toContain('Inicia sesión como familia para elegir a tu mascota.');
    expect(container.textContent).toContain('Sin seleccionar');

    fireEvent.click(container.querySelector('[data-semana="1"]'));
    const dias = container.querySelectorAll('[data-dia]');
    const fechaElegida = dias[1].dataset.dia;
    fireEvent.click(dias[1]);
    expect(container.querySelectorAll('[data-dia]')[1]).toHaveClass('activo');

    fireEvent.click(container.querySelector('[data-hora="10:00"]'));
    const solicitar = container.querySelector('[data-solicitar]');
    expect(solicitar.disabled).toBe(false);
    fireEvent.click(solicitar);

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
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    navegacion = interceptarNavegacion();

    const { container } = render(<TarjetaReserva profesional={profesional()} />);

    const selector = container.querySelector('[data-mascota]');
    expect(selector.options).toHaveLength(2);
    fireEvent.change(selector, { target: { value: 'mas-nala' } });
    expect(container.textContent).toContain('Nala');

    fireEvent.click(container.querySelector('[data-semana="1"]'));
    const fecha = container.querySelector('.dia-calendario.activo').dataset.dia;
    fireEvent.click(container.querySelector('[data-hora="11:00"]'));
    fireEvent.click(container.querySelector('[data-solicitar]'));

    const creada = obtenerReservasDeFamilia('usr-lucia').find(
      (reserva) =>
        reserva.profesionalId === 'pro-ana' && reserva.fecha === fecha && reserva.hora === '11:00',
    );
    expect(creada).toBeDefined();
    expect(creada.mascotaId).toBe('mas-nala');
    expect(creada.estado).toBe('pendiente');
    expect(document.body.textContent).toContain('¡Solicitud enviada!');

    vi.runAllTimers();
    expect(navegacion.destino.href).toBe('/panel-familia.html');
  });

  it('avisa a las cuentas que no son de familia', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
    iniciarSesion('ana@petcare.com', 'Petcare123!');

    const { container } = render(<TarjetaReserva profesional={profesional()} />);
    fireEvent.click(container.querySelector('[data-semana="1"]'));
    fireEvent.click(container.querySelector('[data-hora="09:00"]'));
    fireEvent.click(container.querySelector('[data-solicitar]'));

    expect(document.body.textContent).toContain(
      'Solo las cuentas de familia pueden solicitar servicios.',
    );
  });

  it('exige una mascota cuando la familia no tiene ninguna', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
    registrarUsuario({
      nombre: 'Sin Mascotas',
      correo: 'sinmascotas@petcare.com',
      contrasena: 'Petcare123!',
      rol: 'familia',
    });

    const { container } = render(<TarjetaReserva profesional={profesional()} />);
    expect(container.textContent).toContain('Inicia sesión como familia para elegir a tu mascota.');

    fireEvent.click(container.querySelector('[data-semana="1"]'));
    fireEvent.click(container.querySelector('[data-hora="09:00"]'));
    fireEvent.click(container.querySelector('[data-solicitar]'));

    expect(document.body.textContent).toContain('Selecciona una mascota para continuar.');
  });

  it('deshabilita horas ocupadas y horas ya pasadas', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
    const fecha = generarProximosDias(4, new Date(2026, 5, 17))[0].iso;

    crearReserva({
      familiaId: 'usr-lucia',
      profesionalId: 'pro-ana',
      mascotaId: 'mas-milo',
      servicioId: 'paseos',
      fecha,
      hora: '09:00',
      precio: 30000,
    });

    const { container, unmount } = render(<TarjetaReserva profesional={profesional()} />);
    fireEvent.click(container.querySelector('[data-semana="1"]'));
    expect(container.querySelector('[data-hora="09:00"]').disabled).toBe(true);
    expect(container.querySelector('[data-hora="10:00"]').disabled).toBe(false);
    unmount();

    vi.setSystemTime(new Date(2026, 5, 10, 12, 0, 0));
    const { container: hoy } = render(<TarjetaReserva profesional={profesional()} />);
    expect(hoy.querySelector('[data-hora="09:00"]').disabled).toBe(true);
    expect(hoy.querySelector('[data-hora="11:00"]').disabled).toBe(true);
    expect(hoy.querySelector('[data-hora="17:00"]').disabled).toBe(false);
  });

  it('respeta una intención previa con fecha y hora', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 10, 8, 0, 0));
    iniciarSesion('lucia@petcare.com', 'Petcare123!');

    const { container } = render(
      <TarjetaReserva
        profesional={profesional()}
        intencion={{ fecha: '2026-06-11', hora: '16:00' }}
      />,
    );

    expect(container.textContent).toContain('16:00');
    expect(container.querySelector('[data-solicitar]').disabled).toBe(false);
  });
});
