export const ESTADOS_RESERVA = {
  pendiente: { texto: 'Pendiente', clase: 'etiqueta--amarilla', punto: 'punto-estado--pendiente' },
  confirmada: { texto: 'Confirmada', clase: 'etiqueta--verde', punto: '' },
  completada: { texto: 'Completada', clase: 'etiqueta--azul', punto: '' },
  cancelada: { texto: 'Cancelada', clase: 'etiqueta--naranja', punto: 'punto-estado--cancelada' },
};

export function crearReservaDemo({
  familiaId,
  profesionalId,
  mascotaId,
  servicioId,
  fecha,
  hora,
  duracionMin = 60,
  precio,
  notas = '',
}) {
  return {
    id: `res-${Date.now()}`,
    familiaId,
    profesionalId,
    mascotaId,
    servicioId,
    fecha,
    hora,
    duracionMin,
    precio: Number(precio),
    estado: 'pendiente',
    notas,
    creadaEn: new Date().toISOString(),
  };
}

export function calcularTotal(reservas) {
  return reservas.reduce((total, reserva) => total + Number(reserva.precio ?? 0), 0);
}

export function ordenarReservas(reservas) {
  return [...reservas].sort((a, b) => {
    const fechaA = `${a.fecha}T${a.hora}`;
    const fechaB = `${b.fecha}T${b.hora}`;
    return fechaA.localeCompare(fechaB);
  });
}

export function etiquetaEstado(estado) {
  return ESTADOS_RESERVA[estado] ?? ESTADOS_RESERVA.pendiente;
}

export function puedeCancelar(reserva) {
  return reserva.estado === 'pendiente' || reserva.estado === 'confirmada';
}
