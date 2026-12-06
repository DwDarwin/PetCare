# Petcare

**Petcare** es una aplicación web frontend que conecta a familias con profesionales del cuidado de mascotas: paseos, veterinaria, alojamiento, peluquería y otros servicios. Las familias pueden buscar y filtrar profesionales, consultar perfiles, guardar favoritos y solicitar reservas; los profesionales cuentan con un panel para gestionar su agenda, solicitudes, perfil e ingresos.

Loa datos estan almacenados en **Local storage** 

Despliegue en servidor gratuito cloudflare: (claudfler)
Url: https://petcare.dwmotog5.workers.dev 


## Desarrollado por:

Adriana Ubaque (id: 100187255 )
Cristian Felipe Arenas Galvis (id: 100186228 ) 
Darwin Noriega Martínez (id: 100186254)


## Tecnologías empleadas

Tecnología
---------
**React** 
**React DOM** 
**Vite** 
**JavaScript (ES Modules + JSX)** 
**Bootstrap**
**Bootstrap Icons**
**CSS3**

**Vitest**   - Pruebas unitarias y de integración.
**jsdom**  -  Simulación del DOM en las pruebas.
**React Testing Library**   - Render e interacción con componentes y hooks.
**Playwright**   - Pruebas End-to-End en Chromium. 
**Stylelint**

**Requisitos:** Node.js 20 o superior y npm 10 o superior.

## Instalación y ejecución

```bash
npm install
npx playwright install chromium   # solo la primera vez, para las pruebas E2E
npm run dev
```

La aplicación abre en `http://localhost:5173/inicio.html`.

>No abrir los archivos `.html` con doble clic. El encabezado, el pie de página y los datos se generan con JavaScript y necesitan un servidor local. Abrirlos como `file://` bloquea los módulos y por eso no aparecen el header ni el footer. Usa  `npm run dev`.

## Scripts disponibles

| Comando | Descripción |

| `npm run dev` | Servidor de desarrollo con Vite en `http://localhost:5173`. |
| `npm run build` | Compilación de producción de las seis páginas. |
| `npm run preview` | Vista previa de la compilación. |
| `npm test` | Pruebas unitarias y de integración con Vitest. |
| `npm run test:watch` | Vitest en modo interactivo (watch). |
| `npm run test:coverage` | Pruebas unitarias/integración con reporte de cobertura. |
| `npm run test:e2e` | Pruebas End-to-End con Playwright. |
| `npm run lint:css` | Revisión de estilos con Stylelint. |
| `npm run lint` | Alias de `lint:css`. |

## Estructura del proyecto

```text
Petcare/
├─ inicio.html                 # Entrada React (inicio)
├─ profesionales.html          # Entrada React (catálogo de profesionales)
├─ servicio.html               # Entrada React (detalle del servicio/profesional)
├─ acceso.html                 # Entrada React (inicio de sesión y registro)
├─ panel-familia.html          # Entrada React (panel del rol familia)
├─ panel-profesional.html      # Entrada React (panel del rol profesional)
│
├─ src/                        # Código React
│  ├─ entradas/
│  │  ├─ montar.jsx            # Layout compartido + montaje con createRoot
│  │  ├─ inicio.jsx            # Punto de montaje de la portada
│  │  ├─ profesionales.jsx     # Punto de montaje del catálogo
│  │  ├─ servicio.jsx          # Punto de montaje del detalle
│  │  ├─ acceso.jsx            # Punto de montaje de acceso
│  │  ├─ panel-familia.jsx     # Punto de montaje del panel familia
│  │  └─ panel-profesional.jsx # Punto de montaje del panel profesional
│  ├─ paginas/                 # InicioPage, ProfesionalesPage, ServicioPage, etc.
│  ├─ componentes/
│  │  ├─ layout/               # Navbar, Footer
│  │  ├─ secciones/            # Buscador, PanelFiltros, TarjetaProfesional, TarjetaReserva, Testimonio
│  │  └─ ui/                   # HuellaIcono, Valoracion
│  ├─ hooks/                   # useEstado, useSesion, useFavorito, useBuscador
│  └─ utilidades/
│     └─ busqueda.js           # Construcción de URLs de búsqueda
│
├─ js/                         # Núcleo compartido y módulos legacy conservados
│  ├─ config.js                # Rutas, claves de storage y credenciales demo
│  ├─ nucleo/                  # Almacén global, sesión y sessionStorage
│  ├─ datos/
│  │  ├─ semilla/              # Datos iniciales de demostración
│  │  └─ repositorios/         # Acceso a servicios, usuarios, reservas, etc.
│  ├─ dominio/
│  │  └─ servicios/            # Reglas puras: filtros, reservas e ingresos
│  ├─ componentes/             # Componentes imperativos usados por las pruebas unitarias
│  └─ utilidades/              # DOM, fechas, formato y validaciones
│
├─ css/
│  ├─ main.css                 # Variables, base, componentes y responsive general
│  └─ pages/                   # Estilos específicos de cada vista
│
├─ assets/img/                 # Logos, imágenes de mascotas, profesionales y heroes
├─ pruebas/
│  ├─ unitarias/               # Pruebas unitarias (Vitest)
│  ├─ integracion/             # Pruebas de hooks y componentes React
│  ├─ e2e/                     # Pruebas End-to-End (Playwright)
│  └─ configuracion/           # Setup de Vitest y utilidades de navegación E2E
├─ docs/                       # Arquitectura, convenciones, imágenes e informe de pruebas
│
├─ vite.config.js              # Configuración de Vite (6 entradas HTML)
├─ vitest.config.js            # Configuración de Vitest y cobertura
├─ playwright.config.js        # Configuración de Playwright (Chromium)
└─ stylelint.config.js         # Reglas de estilo CSS
```

## Arquitectura

Petcare es una aplicación frontend multi-página (MPA) sin backend. con Vite se  compilan seis entradas HTML y cada vista carga su punto de entrada correspondiente.

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| **Núcleo** | `js/nucleo/` | Estado global, sesión, persistencia y notificación de cambios. |
| **Datos** | `js/datos/` | Datos  y repositorios de acceso al estado. |
| **Dominio** | `js/dominio/` | Reglas de negocio puras: filtros, reservas e ingresos. |
| **Componentes** | `js/componentes/` y `src/componentes/` | UI compartida y componentes legacy que aún validan las pruebas unitarias. |
| **Páginas** | `src/paginas/` | Componentes React de cada vista. |
| **Utilidades** | `js/utilidades/` y `src/utilidades/` | Formato, fechas, validaciones, DOM y búsqueda. |

### Flujo de datos

1. `js/nucleo/almacen.js` carga el estado desde `sessionStorage`.
2. Los **repositorios** leen y mutan el estado a través de `actualizar()`, que clona, persiste y notifica a los suscriptores.
3. Los **servicios de dominio** aplican reglas puras (filtrado, reservas, ingresos).
4. Las **páginas/componentes** consumen datos y se renderizan; en React, `useEstado()` vuelve a renderizar automáticamente cuando cambia el almacén.

### Persistencia

| Clave de `sessionStorage` | Contenido |
|---|---|
| `petcare:estado` | Estado completo de la aplicación. |
| `petcare:sesion` | Usuario y rol de la sesión activa. |
| `petcare:version` | Versión del esquema de datos. |
| `petcare:intencion-reserva` | Reserva pendiente de completar tras iniciar sesión. |

### Rutas

`/inicio.html`, `/profesionales.html`, `/servicio.html`, `/acceso.html`, `/panel-familia.html` y `/panel-profesional.html`.

## Pruebas realizadas

**unitarias**, **integración (React)** y **End-to-End**.

El reporte HTML se genera en `coverage/index.html`. La configuración exige un mínimo del 85 % en sentencias, ramas, funciones y líneas; las seis páginas React y sus componentes también forman parte de la medición.

### Pruebas unitarias

| Archivo | Cobertura funcional |
|---|---|
| `utilidades.test.js` | Formato de moneda/números, fechas, validaciones de correo y contraseña. |
| `utilidades-extra.test.js` | Casos límite de DOM, formato, fechas y validaciones. |
| `almacen-sesion.test.js` | Almacenamiento, inicio/cierre de sesión, registro, favoritos y reservas. |
| `sesion-almacen-extra.test.js` | Fallos de `sessionStorage`, suscripciones, normalización y protección de rutas. |
| `filtros.test.js` | Filtrado, ordenamiento y paginación del catálogo. |
| `reservas-ingresos.test.js` | Creación de reservas, totales, comisiones e ingresos. |
| `repositorios.test.js` | Acceso a servicios, usuarios, profesionales, mascotas, reservas, favoritos y mensajes. |
| `componentes-legacy.test.js` | Buscador, panel de filtros, tarjetas, valoraciones, notificaciones y layout imperativo. |
| `tarjeta-reserva.test.js` | Flujo de solicitud de reserva, restricciones por rol y horarios. |

### Pruebas de integración (React)

| Archivo | Cobertura funcional |
|---|---|
| `hooks.test.jsx` | `useEstado`, `useSesion`, `useBuscador` y `useFavorito`. |
| `componentes.test.jsx` | `HuellaIcono`, `Valoracion`, `Testimonio`, `TarjetaServicio`, `TarjetaProfesional`, `Navbar` y `Footer`. |
| `componentes-catalogo.test.jsx` | `PanelFiltros` y `TarjetaReserva` en React: filtros, intención de reserva, roles y horarios. |
| `pagina-inicio.test.jsx` | `Buscador`, `construirUrlBusqueda` y render completo de `InicioPage`. |
| `pagina-profesionales.test.jsx` | Catálogo React: categorías, búsqueda, filtros, estado vacío, URL y paginación. |
| `pagina-servicio.test.jsx` | Detalle React: perfil inexistente, galería, favoritos, intención de reserva y tarjeta de reserva. |
| `pagina-acceso.test.jsx` | Acceso React: sesión activa, login, registro, validaciones, visibilidad de contraseña, roles y retorno. |
| `pagina-panel-familia.test.jsx` | Panel de familia React: pestañas, resumen, mensajes, mascotas, favoritos, cuenta y protección por rol. |
| `pagina-panel-profesional.test.jsx` | Panel profesional React: agenda, solicitudes, servicios, ingresos, perfil, estados vacíos y protección por rol. |

### Pruebas End-to-End

| Archivo | Cobertura funcional |
|---|---|
| `acceso.spec.js` | Botones de Google, bloque de ayuda y credenciales incorrectas. |
| `catalogo.spec.js` | Filtros por categoría, mascota y zona; limpieza y detalle de profesional. |
| `consola.spec.js` | Ausencia de errores de JavaScript en páginas públicas y paneles. |
| `navegacion.spec.js` | Inicio, buscador y navegación principal. |
| `paneles.spec.js` | Paneles de familia y profesional: pestañas, mensajes, agenda y perfil. |
| `reserva.spec.js` | Detalle del servicio, flujo completo de reserva y protección de paneles. |

## Cómo ejecutar las pruebas

**No es necesario ejecutar las pruebas una por una.** Cada comando ejecuta automáticamente toda la categoría correspondiente.

### Ejecución completa (recomendada)

```bash
# Todas las pruebas unitarias y de integración, con cobertura
npm run test:coverage

# Todas las pruebas End-to-End
npm run test:e2e

# Unitarias e integración sin cobertura
npm test
```

> `npm run test:e2e` levanta automáticamente el servidor de Vite en local `http://127.0.0.1:5173`  con `playwright.config.js`. La primera vez requiere `npx playwright install chromium`.

### Ejecutar un archivo específico

```bash
# Un archivo de Vitest
npx vitest run pruebas/unitarias/repositorios.test.js

# Un archivo de Playwright
npx playwright test pruebas/e2e/acceso.spec.js
```

### Ejecutar un caso específico por nombre

```bash
# Vitest: filtra por el nombre del test
npx vitest run -t "calcula comisión y neto"

# Playwright: filtra por el título del test
npx playwright test -g "botones de Google"
```

### Modo interactivo (útil para depurar)

```bash
npx vitest                 # modo watch
npx playwright test --ui   # interfaz de Playwright
npx playwright test --headed
```

### Reportes

- **Cobertura:** `coverage/index.html` (generado por `npm run test:coverage`).
- **Playwright:** `playwright-report/index.html` (se abre con `npx playwright show-report`).




