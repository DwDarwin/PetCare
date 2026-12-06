import { aFecha } from '../../utilidades/fechas.js';

export function filtrarProfesionales(profesionales, filtros = {}) {
  const {
    texto = '',
    categoria = 'todos',
    mascota = 'todos',
    precioMax = Number.POSITIVE_INFINITY,
    valoracionMin = 0,
    soloVerificados = false,
    fecha = '',
  } = filtros;

  const busqueda = String(texto).trim().toLowerCase();
  const diaSemana = fecha ? aFecha(fecha).getDay() : null;

  return profesionales.filter((profesional) => {
    if (categoria !== 'todos' && profesional.tipoServicio !== categoria) return false;
    if (mascota !== 'todos' && !profesional.mascotas.includes(mascota)) return false;
    if (Number.isFinite(precioMax) && profesional.precio > precioMax) return false;
    if (profesional.valoracion < valoracionMin) return false;
    if (soloVerificados && !profesional.verificado) return false;

    if (diaSemana !== null && !profesional.diasDisponibles.includes(diaSemana)) return false;

    if (busqueda) {
      const contenido = [
        profesional.nombre,
        profesional.especialidad,
        profesional.zona,
        profesional.ciudad,
      ]
        .join(' ')
        .toLowerCase();

      if (!contenido.includes(busqueda)) return false;
    }

    return true;
  });
}

export function ordenarProfesionales(profesionales) {
  return [...profesionales].sort((a, b) => {
    if (a.masReservado !== b.masReservado) return a.masReservado ? -1 : 1;
    if (a.verificado !== b.verificado) return a.verificado ? -1 : 1;
    return b.valoracion - a.valoracion;
  });
}

export function paginar(lista, pagina = 1, porPagina = 6) {
  const totalPaginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;
  return {
    elementos: lista.slice(inicio, inicio + porPagina),
    paginaActual,
    totalPaginas,
    total: lista.length,
    inicio: lista.length === 0 ? 0 : inicio + 1,
    fin: Math.min(inicio + porPagina, lista.length),
  };
}
