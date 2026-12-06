const PREFIJO = 'petcare:';

function obtenerAlmacen() {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function guardar(clave, valor) {
  const almacen = obtenerAlmacen();
  if (!almacen) return false;

  try {
    almacen.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

export function leer(clave, porDefecto = null) {
  const almacen = obtenerAlmacen();
  if (!almacen) return porDefecto;

  try {
    const valor = almacen.getItem(clave);
    return valor === null ? porDefecto : JSON.parse(valor);
  } catch {
    return porDefecto;
  }
}

export function eliminar(clave) {
  const almacen = obtenerAlmacen();
  if (!almacen) return false;

  try {
    almacen.removeItem(clave);
    return true;
  } catch {
    return false;
  }
}

export function limpiarTodo() {
  const almacen = obtenerAlmacen();
  if (!almacen) return false;

  try {
    Object.keys(almacen)
      .filter((clave) => clave.startsWith(PREFIJO))
      .forEach((clave) => almacen.removeItem(clave));
    return true;
  } catch {
    return false;
  }
}
