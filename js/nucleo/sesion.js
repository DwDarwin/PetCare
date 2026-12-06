import { CLAVES, CIUDAD_POR_DEFECTO, RUTAS } from '../config.js';
import { actualizar, obtenerEstado } from './almacen.js';
import { guardar, leer, eliminar } from './almacenamiento.js';

export function obtenerSesion() {
  return leer(CLAVES.sesion);
}

export function usuarioActual() {
  const sesion = obtenerSesion();
  if (!sesion) return null;
  return obtenerEstado().usuarios.find((usuario) => usuario.id === sesion.idUsuario) ?? null;
}

export function obtenerRutaPanel(rol) {
  return rol === 'profesional' ? RUTAS.panelProfesional : RUTAS.panelFamilia;
}

export function iniciarSesion(correo, contrasena) {
  const correoLimpio = String(correo ?? '').trim().toLowerCase();
  const usuario = obtenerEstado().usuarios.find(
    (candidato) => candidato.correo.toLowerCase() === correoLimpio,
  );

  if (!usuario || usuario.contrasena !== contrasena) {
    return {
      ok: false,
      mensaje: 'Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.',
    };
  }

  const sesion = {
    idUsuario: usuario.id,
    rol: usuario.rol,
    iniciadaEn: new Date().toISOString(),
  };
  guardar(CLAVES.sesion, sesion);

  return { ok: true, usuario, sesion };
}

export function cerrarSesion() {
  eliminar(CLAVES.sesion);
}

export function registrarUsuario({ nombre, correo, contrasena, rol, telefono = '', ciudad = CIUDAD_POR_DEFECTO }) {
  const correoLimpio = String(correo ?? '').trim().toLowerCase();
  const existe = obtenerEstado().usuarios.some(
    (usuario) => usuario.correo.toLowerCase() === correoLimpio,
  );

  if (existe) {
    return { ok: false, mensaje: 'Ya existe una cuenta con este correo electrónico.' };
  }

  const id = `usr-${Date.now()}`;
  const usuario = {
    id,
    nombre: String(nombre ?? '').trim(),
    correo: correoLimpio,
    contrasena,
    rol,
    telefono,
    ciudad,
    creadoEn: new Date().toISOString().slice(0, 10),
  };

  actualizar((estado) => {
    estado.usuarios.push(usuario);

    if (rol === 'profesional') {
      estado.profesionales.push({
        id: `pro-${Date.now()}`,
        usuarioId: id,
        nombre: usuario.nombre,
        tipoServicio: 'paseos',
        especialidad: 'Paseos y compañía',
        descripcion:
          'Perfil profesional recién creado. Completa tu descripción y tus servicios desde el panel.',
        ciudad,
        zona: 'Bogotá D.C.',
        distanciaKm: 0,
        precio: 30000,
        unidadPrecio: 'paseo',
        valoracion: 0,
        opiniones: 0,
        verificado: false,
        masReservado: false,
        imagen: '/assets/img/sin-imagen.svg',
        anosExperiencia: 0,
        disponibilidad: 'Lunes a viernes · 09:00 a 18:00',
        diasDisponibles: [1, 2, 3, 4, 5],
        mascotas: ['perros', 'gatos'],
        incluye: [],
        servicios: [
          { nombre: 'Paseo individual · 60 min', precio: 30000, duracion: '60 min' },
        ],
      });
    }
  });

  guardar(CLAVES.sesion, {
    idUsuario: usuario.id,
    rol: usuario.rol,
    iniciadaEn: new Date().toISOString(),
  });

  return { ok: true, usuario };
}

export function requiereRol(rol) {
  const usuario = usuarioActual();

  if (!usuario) {
    const retorno = `${window.location.pathname}${window.location.search}`;
    window.location.href = `${RUTAS.acceso}?retorno=${encodeURIComponent(retorno)}`;
    return null;
  }

  if (usuario.rol !== rol) {
    window.location.href = obtenerRutaPanel(usuario.rol);
    return null;
  }

  return usuario;
}

export function redirigirSiAutenticado() {
  const usuario = usuarioActual();
  if (!usuario) return null;
  window.location.href = obtenerRutaPanel(usuario.rol);
  return usuario;
}

export function actualizarUsuario(id, cambios) {
  let actualizado = null;

  actualizar((estado) => {
    const usuario = estado.usuarios.find((candidato) => candidato.id === id);
    if (!usuario) return;
    Object.assign(usuario, cambios);
    actualizado = usuario;
  });

  return actualizado;
}
