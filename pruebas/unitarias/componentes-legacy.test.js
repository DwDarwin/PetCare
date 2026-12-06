import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUTAS } from '../../js/config.js';
import { restablecerDemo } from '../../js/nucleo/almacen.js';
import { limpiarTodo } from '../../js/nucleo/almacenamiento.js';
import { iniciarSesion, obtenerSesion } from '../../js/nucleo/sesion.js';
import { obtenerProfesionales } from '../../js/datos/repositorios/profesionales.repositorio.js';
import { renderizarBuscador } from '../../js/componentes/secciones/buscador.js';
import { renderizarPanelFiltros } from '../../js/componentes/secciones/panel-filtros.js';
import {
  inicializarFavoritos,
  renderizarTarjetaProfesional,
  renderizarTarjetasProfesionales,
} from '../../js/componentes/secciones/tarjeta-profesional.js';
import { renderizarValoracion } from '../../js/componentes/ui/valoracion.js';
import { mostrarNotificacion } from '../../js/componentes/ui/notificacion.js';
import { renderizarBarraNavegacion } from '../../js/componentes/layout/barra-navegacion.js';
import { renderizarPiePagina } from '../../js/componentes/layout/pie-pagina.js';
import { interceptarNavegacion } from '../configuracion/navegacion.js';

let navegacion = null;

function crearContenedor() {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  return contenedor;
}

beforeEach(() => {
  sessionStorage.clear();
  restablecerDemo();
  limpiarTodo();
  restablecerDemo();
  document.body.innerHTML = '';
  delete document.body.dataset.pagina;
});

afterEach(() => {
  navegacion?.restaurar();
  navegacion = null;
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('buscador imperativo', () => {
  it('renderiza los filtros y notifica los valores recortados', () => {
    const contenedor = crearContenedor();
    const alBuscar = vi.fn();

    renderizarBuscador(contenedor, {
      valoresIniciales: { servicio: 'paseos', ubicacion: 'Chicó' },
      alBuscar,
    });

    const selector = contenedor.querySelector('#buscar-servicio');
    expect(selector.value).toBe('paseos');
    expect(contenedor.textContent).toContain('Buscar profesionales');

    selector.value = '';
    selector.dispatchEvent(new Event('change'));
    expect(selector.classList.contains('buscador__control--vacio')).toBe(true);

    selector.value = 'veterinaria';
    selector.dispatchEvent(new Event('change'));
    expect(selector.classList.contains('buscador__control--vacio')).toBe(false);

    contenedor.querySelector('#buscar-ubicacion').value = '  Usaquén  ';
    contenedor.querySelector('form').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );

    expect(alBuscar).toHaveBeenCalledWith({
      servicio: 'veterinaria',
      ubicacion: 'Usaquén',
      fecha: '',
    });
  });

  it('navega al catálogo cuando no recibe callback', () => {
    navegacion = interceptarNavegacion();
    const contenedor = crearContenedor();

    renderizarBuscador(contenedor, {
      valoresIniciales: { servicio: 'alojamiento', ubicacion: 'Cedritos' },
    });

    contenedor.querySelector('form').dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );

    expect(navegacion.destino.href).toBe(
      `${RUTAS.profesionales}?servicio=alojamiento&ubicacion=Cedritos`,
    );
  });

  it('ignora contenedores nulos', () => {
    expect(() => renderizarBuscador(null)).not.toThrow();
  });
});

describe('panel de filtros', () => {
  it('refleja los filtros y emite cambios', () => {
    const contenedor = crearContenedor();
    const alCambiar = vi.fn();

    renderizarPanelFiltros(
      contenedor,
      {
        mascota: 'perros',
        precioMax: Number.NaN,
        fecha: '2026-01-05',
        valoracionMin: 4,
        soloVerificados: true,
        soloDisponibles: true,
      },
      alCambiar,
    );

    expect(contenedor.textContent).toContain('$ 70.000');
    expect(contenedor.querySelector('[name="mascota"]:checked').value).toBe('perros');

    const rango = contenedor.querySelector('[name="precioMax"]');
    rango.value = '40000';
    rango.dispatchEvent(new Event('input'));
    expect(contenedor.querySelector('[data-precio-valor]').textContent).toBe('$ 40.000');
    rango.dispatchEvent(new Event('change'));
    expect(alCambiar).toHaveBeenLastCalledWith(
      expect.objectContaining({ precioMax: 40000, mascota: 'perros' }),
    );

    const gatos = contenedor.querySelector('[name="mascota"][value="gatos"]');
    gatos.checked = true;
    gatos.dispatchEvent(new Event('change'));
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ mascota: 'gatos' }));

    const fecha = contenedor.querySelector('[name="fecha"]');
    fecha.value = '2026-02-10';
    fecha.dispatchEvent(new Event('change'));
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ fecha: '2026-02-10' }));

    const valoracion = contenedor.querySelector('[name="valoracionMin"]');
    valoracion.checked = false;
    valoracion.dispatchEvent(new Event('change'));
    expect(alCambiar).toHaveBeenLastCalledWith(expect.objectContaining({ valoracionMin: 0 }));

    const verificados = contenedor.querySelector('[name="soloVerificados"]');
    verificados.checked = false;
    verificados.dispatchEvent(new Event('change'));
    expect(alCambiar).toHaveBeenLastCalledWith(
      expect.objectContaining({ soloVerificados: false }),
    );

    const disponibles = contenedor.querySelector('[name="soloDisponibles"]');
    disponibles.checked = false;
    disponibles.dispatchEvent(new Event('change'));
    expect(alCambiar).toHaveBeenLastCalledWith(
      expect.objectContaining({ soloDisponibles: false }),
    );

    contenedor.querySelector('[data-limpiar-filtros]').click();
    expect(alCambiar).toHaveBeenLastCalledWith(
      expect.objectContaining({
        categoria: 'todos',
        mascota: 'todos',
        precioMax: 70000,
        fecha: '',
        texto: '',
        pagina: 1,
      }),
    );

    expect(() => renderizarPanelFiltros(null, {}, alCambiar)).not.toThrow();
  });
});

describe('tarjeta profesional imperativa', () => {
  it('genera las tarjetas con sus datos', () => {
    const [ana] = obtenerProfesionales();
    const html = renderizarTarjetaProfesional(ana, { usuarioId: null });

    expect(html).toContain(ana.nombre);
    expect(html).toContain(`data-profesional="${ana.id}"`);
    expect(html).toContain('bi-heart');
    expect(renderizarTarjetasProfesionales([ana, ana])).toContain(ana.id);
  });

  it('pide iniciar sesión a las visitas', () => {
    vi.useFakeTimers();
    navegacion = interceptarNavegacion({ pathname: '/profesionales.html', search: '' });
    const [ana] = obtenerProfesionales();
    const contenedor = crearContenedor();

    contenedor.innerHTML = renderizarTarjetaProfesional(ana);
    inicializarFavoritos(contenedor);
    contenedor.querySelector('[data-favorito]').click();

    expect(document.body.textContent).toContain('Inicia sesión para guardar tus favoritos.');
    vi.runAllTimers();
    expect(navegacion.destino.href).toContain('/acceso.html?retorno=');
  });

  it('alterna favoritos para una cuenta de familia', () => {
    iniciarSesion('carlos@petcare.com', 'Petcare123!');
    const [ana] = obtenerProfesionales();
    const contenedor = crearContenedor();

    contenedor.innerHTML = renderizarTarjetaProfesional(ana, { usuarioId: 'usr-carlos' });
    inicializarFavoritos(contenedor);

    const boton = contenedor.querySelector('[data-favorito]');
    boton.click();
    expect(boton.classList.contains('activo')).toBe(true);
    expect(boton.getAttribute('aria-pressed')).toBe('true');
    expect(boton.getAttribute('aria-label')).toBe('Quitar de favoritos');
    expect(boton.querySelector('i').className).toContain('bi-heart-fill');

    boton.click();
    expect(boton.classList.contains('activo')).toBe(false);
    expect(boton.getAttribute('aria-pressed')).toBe('false');
    expect(boton.querySelector('i').className).toContain('bi-heart');
  });

  it('avisa cuando la cuenta no es de familia', () => {
    iniciarSesion('ana@petcare.com', 'Petcare123!');
    const [ana] = obtenerProfesionales();
    const contenedor = crearContenedor();

    contenedor.innerHTML = renderizarTarjetaProfesional(ana, { usuarioId: 'usr-ana' });
    inicializarFavoritos(contenedor);
    contenedor.querySelector('[data-favorito]').click();

    expect(document.body.textContent).toContain(
      'Solo las cuentas de familia pueden guardar favoritos.',
    );
  });
});

describe('valoración y notificaciones', () => {
  it('dibuja estrellas y texto de valoración', () => {
    const html = renderizarValoracion(4.2, 10);
    document.body.innerHTML = html;

    expect(document.body.textContent).toContain('4,2 · 10 opiniones');
    expect(document.querySelectorAll('.bi-star-fill')).toHaveLength(4);
    expect(document.body.textContent).toContain('4,2');
  });

  it('muestra, cierra y autodestruye notificaciones', () => {
    vi.useFakeTimers();
    document.querySelector('#contenedor-notificaciones')?.remove();

    const elemento = mostrarNotificacion('Mensaje de prueba', 'exito', 1000);
    expect(document.querySelector('#contenedor-notificaciones')).not.toBeNull();
    expect(elemento.className).toContain('notificacion--exito');

    elemento.querySelector('.notificacion__cerrar').click();
    expect(document.body.contains(elemento)).toBe(false);

    const otra = mostrarNotificacion('Otra', 'tipo-desconocido', 500);
    expect(otra.querySelector('i').className).toContain('bi-info-circle');
    vi.advanceTimersByTime(500);
    expect(document.body.contains(otra)).toBe(false);
  });
});

describe('layout imperativo', () => {
  it('pinta la barra para invitados y para profesionales', () => {
    document.body.dataset.pagina = 'inicio';
    const contenedor = crearContenedor();

    renderizarBarraNavegacion(contenedor);
    expect(contenedor.textContent).toContain('Iniciar sesión');
    expect(contenedor.querySelector('.menu-principal__enlace.activo').textContent).toBe('Inicio');

    iniciarSesion('ana@petcare.com', 'Petcare123!');
    const autenticado = crearContenedor();
    renderizarBarraNavegacion(autenticado);

    expect(autenticado.textContent).toContain('Mi panel');
    expect(autenticado.querySelector('a[href="/panel-profesional.html"]')).not.toBeNull();
    expect(autenticado.querySelector('.avatar').textContent).toBe('AT');
  });

  it('cierra sesión desde la barra', () => {
    vi.useFakeTimers();
    navegacion = interceptarNavegacion();
    iniciarSesion('lucia@petcare.com', 'Petcare123!');
    const contenedor = crearContenedor();

    renderizarBarraNavegacion(contenedor);
    contenedor.querySelector('[data-cerrar-sesion]').click();

    expect(obtenerSesion()).toBeNull();
    expect(document.body.textContent).toContain('Sesión cerrada. Hasta pronto.');
    vi.runAllTimers();
    expect(navegacion.destino.href).toBe(RUTAS.inicio);
  });

  it('pinta el pie de página e ignora contenedores nulos', () => {
    const contenedor = crearContenedor();
    renderizarPiePagina(contenedor);

    expect(contenedor.textContent).toContain('Para tu mascota');
    expect(contenedor.querySelector('a[href="mailto:hola@petcare.com"]')).not.toBeNull();
    expect(() => renderizarBarraNavegacion(null)).not.toThrow();
    expect(() => renderizarPiePagina(null)).not.toThrow();
  });
});
