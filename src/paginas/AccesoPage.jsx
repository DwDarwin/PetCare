import { useState } from 'react';
import { RUTAS } from '../../js/config.js';
import {
  cerrarSesion,
  iniciarSesion,
  obtenerRutaPanel,
  registrarUsuario,
} from '../../js/nucleo/sesion.js';
import {
  esCorreoValido,
  validarConfirmacion,
  validarContrasena,
  validarRequerido,
} from '../../js/utilidades/validaciones.js';
import { mostrarNotificacion } from '../../js/componentes/ui/notificacion.js';
import { useSesion } from '../hooks/useSesion.js';

function obtenerRetorno() {
  const retorno = new URLSearchParams(window.location.search).get('retorno');
  return retorno && retorno.startsWith('/') && !retorno.startsWith('//') ? retorno : null;
}

function obtenerRolInicial() {
  return new URLSearchParams(window.location.search).get('rol') === 'profesional'
    ? 'profesional'
    : 'familia';
}

function Campo({
  id,
  name,
  etiqueta,
  tipo = 'text',
  valor,
  alCambiar,
  icono,
  placeholder,
  autoComplete,
  error,
  ayuda = null,
  visibleContrasena = false,
  alAlternarContrasena = null,
}) {
  return (
    <div className={`campo ${error ? 'campo--error' : ''}`}>
      <label className="campo__etiqueta" htmlFor={id}>{etiqueta}</label>
      <div className="campo__control-envoltura">
        <i className={`bi ${icono}`} aria-hidden="true" />
        <input
          className="campo__control"
          id={id}
          name={name}
          type={tipo}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          value={valor}
          aria-invalid={error ? 'true' : undefined}
          onChange={(evento) => alCambiar(evento.target.value)}
        />
        {alAlternarContrasena && (
          <button
            className="campo__accion"
            type="button"
            data-ver-contrasena={id}
            aria-label={visibleContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onClick={alAlternarContrasena}
          >
            <i className={`bi ${visibleContrasena ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {ayuda && <p className="campo__ayuda">{ayuda}</p>}
      <p className="campo__error" data-error>{error ?? ''}</p>
    </div>
  );
}

export default function AccesoPage() {
  const usuario = useSesion();

  const [login, setLogin] = useState({ correo: '', contrasena: '', recordarme: true });
  const [erroresLogin, setErroresLogin] = useState({});
  const [errorLogin, setErrorLogin] = useState('');
  const [verLogin, setVerLogin] = useState(false);

  const [registro, setRegistro] = useState({
    rol: obtenerRolInicial(),
    nombre: '',
    correo: '',
    contrasena: '',
    confirmar: '',
    terminos: false,
  });
  const [erroresRegistro, setErroresRegistro] = useState({});
  const [errorRegistro, setErrorRegistro] = useState('');
  const [verRegistro, setVerRegistro] = useState({ contrasena: false, confirmar: false });

  function redirigirDespuesDeEntrar(usuarioActivo) {
    window.location.href = obtenerRetorno() ?? obtenerRutaPanel(usuarioActivo.rol);
  }

  function manejarLogin(evento) {
    evento.preventDefault();
    const errores = {};

    if (!esCorreoValido(login.correo)) errores.correo = 'Escribe un correo electrónico válido.';
    if (!validarRequerido(login.contrasena)) errores.contrasena = 'Escribe tu contraseña.';

    setErroresLogin(errores);
    if (Object.keys(errores).length > 0) return;

    const resultado = iniciarSesion(login.correo, login.contrasena);

    if (!resultado.ok) {
      setErrorLogin(resultado.mensaje);
      mostrarNotificacion(resultado.mensaje, 'error');
      return;
    }

    setErrorLogin('');
    mostrarNotificacion(`¡Hola de nuevo, ${resultado.usuario.nombre.split(' ')[0]}!`, 'exito');
    window.setTimeout(() => redirigirDespuesDeEntrar(resultado.usuario), 500);
  }

  function manejarRegistro(evento) {
    evento.preventDefault();
    const errores = {};

    if (!validarRequerido(registro.nombre) || registro.nombre.trim().length < 3) {
      errores.nombre = 'Escribe tu nombre y apellidos.';
    }
    if (!esCorreoValido(registro.correo)) {
      errores.correo = 'Escribe un correo electrónico válido.';
    }

    const fuerza = validarContrasena(registro.contrasena);
    if (!fuerza.valida) errores.contrasena = fuerza.errores.join(' ');

    if (!validarConfirmacion(registro.contrasena, registro.confirmar)) {
      errores.confirmar = 'Las contraseñas no coinciden.';
    }

    setErroresRegistro(errores);

    if (!registro.terminos) {
      mostrarNotificacion('Debes aceptar los términos y la política de privacidad.', 'error');
      return;
    }

    if (Object.keys(errores).length > 0) return;

    const resultado = registrarUsuario({
      nombre: registro.nombre,
      correo: registro.correo,
      contrasena: registro.contrasena,
      rol: registro.rol,
    });

    if (!resultado.ok) {
      setErrorRegistro(resultado.mensaje);
      mostrarNotificacion(resultado.mensaje, 'error');
      return;
    }

    setErrorRegistro('');
    mostrarNotificacion('¡Tu cuenta está lista! Bienvenido a Petcare.', 'exito');
    window.setTimeout(() => redirigirDespuesDeEntrar(resultado.usuario), 700);
  }

  function cerrarSesionActiva() {
    cerrarSesion();
    mostrarNotificacion('Sesión cerrada.', 'exito');
    window.setTimeout(() => window.location.reload(), 500);
  }

  function google(evento) {
    evento.preventDefault();
    mostrarNotificacion('El acceso con Google estará disponible próximamente.', 'info');
  }

  return (
    <>
      <section className="acceso-heroe">
        <div className="contenedor acceso-heroe__rejilla">
          <div>
            <p className="etiqueta-seccion">Un solo lugar para cuidar mejor</p>
            <h1 className="acceso-heroe__titulo">Tu vínculo empieza aquí.</h1>
            <p className="acceso-heroe__texto">
              Reserva con confianza, guarda a tus favoritos y recibe novedades de tu mascota. O
              comparte tu vocación como profesional.
            </p>
            <div className="acceso-heroe__sellos">
              <span className="etiqueta etiqueta--naranja">Sin coste de alta</span>
              <span className="etiqueta etiqueta--azul">Datos protegidos</span>
            </div>
          </div>
          <div className="acceso-heroe__media">
            <img
              src="/assets/img/heroes/acceso.svg"
              alt="Perro descansando en un sofá junto a una ventana"
              width="1200"
              height="900"
            />
          </div>
        </div>
      </section>

      <section className="contenedor">
        <div className="alerta-sesion" id="alerta-sesion">
          {usuario && (
            <div className="alerta alerta--exito">
              <i className="bi bi-check-circle" aria-hidden="true" />
              <div className="flex-grow-1">
                <p><strong>Ya tienes una sesión activa como {usuario.nombre}.</strong></p>
                <p className="mb-2">Puedes ir a tu panel o cerrar sesión para entrar con otra cuenta.</p>
                <div className="d-flex flex-wrap gap-2">
                  <a className="boton boton--primario boton--sm" href={obtenerRutaPanel(usuario.rol)}>
                    Ir a mi panel
                  </a>
                  <button
                    className="boton boton--contorno boton--sm"
                    type="button"
                    data-cerrar-sesion-acceso
                    onClick={cerrarSesionActiva}
                  >
                    Cerrar sesión
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rejilla-acceso">
          <article className="tarjeta tarjeta-acceso">
            <span className="tarjeta-acceso__etiqueta">Ya soy parte</span>
            <h2 className="tarjeta-acceso__titulo">Qué bueno verte de nuevo.</h2>
            <p className="tarjeta-acceso__texto">
              Entra para seguir cuidando de lo que más quieres.
            </p>

            <div className="alerta alerta--error mb-3" id="error-login" hidden={!errorLogin}>
              {errorLogin && (
                <>
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <p>{errorLogin}</p>
                </>
              )}
            </div>

            <form className="formulario-acceso" id="formulario-login" noValidate onSubmit={manejarLogin}>
              <Campo
                id="login-correo"
                name="correo"
                etiqueta="Correo electrónico"
                tipo="email"
                icono="bi-envelope"
                placeholder="tucorreo@email.com"
                autoComplete="email"
                valor={login.correo}
                alCambiar={(correo) => setLogin((actual) => ({ ...actual, correo }))}
                error={erroresLogin.correo}
              />
              <Campo
                id="login-contrasena"
                name="contrasena"
                etiqueta="Contraseña"
                tipo={verLogin ? 'text' : 'password'}
                icono="bi-lock"
                placeholder="••••••••"
                autoComplete="current-password"
                valor={login.contrasena}
                alCambiar={(contrasena) => setLogin((actual) => ({ ...actual, contrasena }))}
                error={erroresLogin.contrasena}
                visibleContrasena={verLogin}
                alAlternarContrasena={() => setVerLogin((visible) => !visible)}
              />

              <div className="fila-entre">
                <label className="casilla">
                  <input
                    type="checkbox"
                    id="login-recordarme"
                    checked={login.recordarme}
                    onChange={(evento) => setLogin((actual) => ({ ...actual, recordarme: evento.target.checked }))}
                  />
                  <span>Recordarme</span>
                </label>
                <a className="enlace-pequeno" href="mailto:hola@petcare.com">¿La olvidaste?</a>
              </div>

              <button className="boton boton--primario boton--bloque" type="submit">
                Iniciar sesión <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>

              <p className="separador-texto">o accede con tu cuenta de Google</p>
              <a className="boton boton--google boton--bloque" href="#" data-google onClick={google}>
                Continuar con Google
              </a>
            </form>

            <div className="alerta alerta--info mt-3">
              <i className="bi bi-shield-check" aria-hidden="true" />
              <div>
                <p className="mb-1"><strong>Tu información siempre está protegida.</strong></p>
                <p className="mb-0">
                  ¿Necesitas ayuda para entrar? Escríbenos a <a href="mailto:hola@petcare.com">hola@petcare.com</a>.
                </p>
              </div>
            </div>
          </article>

          <article className="tarjeta tarjeta-acceso">
            <span className="tarjeta-acceso__etiqueta tarjeta-acceso__etiqueta--naranja">Nuevo en Petcare</span>
            <h2 className="tarjeta-acceso__titulo">Hagamos una buena familia.</h2>
            <p className="tarjeta-acceso__texto">
              Crear tu cuenta es gratis. Elige cómo quieres participar.
            </p>

            <div className="alerta alerta--error mb-3" id="error-registro" hidden={!errorRegistro}>
              {errorRegistro && (
                <>
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <p>{errorRegistro}</p>
                </>
              )}
            </div>

            <form className="formulario-acceso" id="formulario-registro" noValidate onSubmit={manejarRegistro}>
              <div>
                <p className="campo__etiqueta mb-2">Quiero registrarme como</p>
                <div className="selector-rol">
                  <label className="selector-rol__opcion">
                    <input
                      type="radio"
                      name="rol-registro"
                      id="rol-familia"
                      value="familia"
                      checked={registro.rol === 'familia'}
                      onChange={() => setRegistro((actual) => ({ ...actual, rol: 'familia' }))}
                    />
                    <i className="bi bi-house-heart" aria-hidden="true" /> Familia
                  </label>
                  <label className="selector-rol__opcion">
                    <input
                      type="radio"
                      name="rol-registro"
                      id="rol-profesional"
                      value="profesional"
                      checked={registro.rol === 'profesional'}
                      onChange={() => setRegistro((actual) => ({ ...actual, rol: 'profesional' }))}
                    />
                    <i className="bi bi-briefcase" aria-hidden="true" /> Profesional
                  </label>
                </div>
              </div>

              <Campo
                id="registro-nombre"
                name="nombre"
                etiqueta="Nombre y apellidos"
                icono="bi-person"
                placeholder="Tu nombre completo"
                autoComplete="name"
                valor={registro.nombre}
                alCambiar={(nombre) => setRegistro((actual) => ({ ...actual, nombre }))}
                error={erroresRegistro.nombre}
              />
              <Campo
                id="registro-correo"
                name="correo"
                etiqueta="Correo electrónico"
                tipo="email"
                icono="bi-envelope"
                placeholder="tucorreo@email.com"
                autoComplete="email"
                valor={registro.correo}
                alCambiar={(correo) => setRegistro((actual) => ({ ...actual, correo }))}
                error={erroresRegistro.correo}
              />
              <Campo
                id="registro-contrasena"
                name="contrasena"
                etiqueta="Crea una contraseña"
                tipo={verRegistro.contrasena ? 'text' : 'password'}
                icono="bi-lock"
                placeholder="Al menos 8 caracteres"
                autoComplete="new-password"
                valor={registro.contrasena}
                alCambiar={(contrasena) => setRegistro((actual) => ({ ...actual, contrasena }))}
                error={erroresRegistro.contrasena}
                ayuda="Incluye una mayúscula, un número y un símbolo."
                visibleContrasena={verRegistro.contrasena}
                alAlternarContrasena={() =>
                  setVerRegistro((actual) => ({ ...actual, contrasena: !actual.contrasena }))
                }
              />
              <Campo
                id="registro-confirmar"
                name="confirmar"
                etiqueta="Confirma tu contraseña"
                tipo={verRegistro.confirmar ? 'text' : 'password'}
                icono="bi-lock"
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
                valor={registro.confirmar}
                alCambiar={(confirmar) => setRegistro((actual) => ({ ...actual, confirmar }))}
                error={erroresRegistro.confirmar}
                visibleContrasena={verRegistro.confirmar}
                alAlternarContrasena={() =>
                  setVerRegistro((actual) => ({ ...actual, confirmar: !actual.confirmar }))
                }
              />

              <label className="casilla">
                <input
                  type="checkbox"
                  id="registro-terminos"
                  checked={registro.terminos}
                  onChange={(evento) => setRegistro((actual) => ({ ...actual, terminos: evento.target.checked }))}
                />
                <span>Acepto los Términos y condiciones y la Política de privacidad de Petcare.</span>
              </label>

              <button className="boton boton--primario boton--bloque" type="submit">
                Crear mi cuenta <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>

              <p className="separador-texto">o regístrate con Google</p>
              <a className="boton boton--google boton--bloque" href="#" data-google onClick={google}>
                Registrarme con Google
              </a>
            </form>
          </article>
        </div>

        <div className="banner-ayuda">
          <div>
            <h2 className="banner-ayuda__titulo">¿Tienes alguna duda?</h2>
            <p className="banner-ayuda__texto">
              Nuestro equipo está contigo: hola@petcare.com · L–V, de 9:00 a 18:00.
            </p>
          </div>
          <a className="boton boton--claro" href="mailto:hola@petcare.com">Escríbenos</a>
        </div>
      </section>
    </>
  );
}
