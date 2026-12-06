# Petcare — explicación para la exposición

## ¿Qué es Petcare?

Petcare es una aplicación web que conecta a familias con profesionales del cuidado de mascotas: paseos, veterinaria, alojamiento, peluquería y cuidado a domicilio. Las familias pueden buscar y filtrar profesionales, guardar favoritos y solicitar reservas. Los profesionales tienen un panel para gestionar su agenda, solicitudes, perfil e ingresos.

Es un proyecto **solo de frontend**: no tiene backend ni base de datos externa. Los datos de demostración viven en el estado de la aplicación y se persisten en `sessionStorage`.

## ¿Cómo está construido?

- **React 19 + Vite 6** para la interfaz y el empaquetado.
- **Aplicación multipágina (MPA)**: existen seis entradas HTML (`inicio`, `profesionales`, `servicio`, `acceso`, `panel-familia` y `panel-profesional`). Cada HTML carga su archivo de `src/entradas/`, que monta con React la barra de navegación, el pie de página y la vista correspondiente.
- **Bootstrap 5 y Bootstrap Icons** como base visual, complementados con CSS propio por página.
- **Sin backend**: la información se guarda en `sessionStorage`, por lo que la demo funciona completamente en el navegador.
- Los assets se copian automáticamente a `dist/` durante el build.

## Arquitectura por capas

```text
Entradas HTML
    ↓
src/entradas/  →  montan React
    ↓
src/paginas/   →  vistas completas
    ↓
src/componentes/ + src/hooks/  →  interfaz y estado de React
    ↓
js/nucleo/  →  estado global, sesión y almacenamiento
    ↓
js/datos/   →  datos de demostración y repositorios
    ↓
js/dominio/ →  reglas de negocio puras
```

| Capa | Responsabilidad |
|---|---|
| **Presentación** (`src/`) | Páginas, componentes, hooks y entradas React. |
| **Núcleo** (`js/nucleo/`) | Estado centralizado, sesión y persistencia en `sessionStorage`. |
| **Datos** (`js/datos/`) | Datos iniciales y repositorios que leen o modifican el estado. |
| **Dominio** (`js/dominio/`) | Reglas puras de filtros, reservas e ingresos. |
| **Utilidades** (`js/utilidades/`) | Fechas, formatos, validaciones y ayuda para el DOM. |

La interfaz React consume el núcleo compartido mediante `useEstado()` y `useSesion()`. Cuando un repositorio cambia el estado, los componentes suscritos se vuelven a renderizar automáticamente. Así, la lógica de negocio no se duplica entre páginas.

## Flujo de una reserva

1. La familia filtra profesionales por servicio, zona, mascota, precio o disponibilidad.
2. Abre el perfil del profesional y elige día, hora y mascota.
3. Si no ha iniciado sesión, la intención de reserva se guarda temporalmente y se redirige al acceso.
4. Después de iniciar sesión, vuelve al servicio y la selección se recupera.
5. La reserva se crea y aparece en el panel de la familia y en las solicitudes del profesional.
6. El profesional puede aceptarla o rechazarla desde su panel.

## Pruebas aplicadas

| Tipo | Herramienta | Qué comprueba |
|---|---|---|
| **Unitarias** | Vitest + jsdom | Núcleo, almacenamiento, sesión, repositorios, filtros, reservas, ingresos, formatos y validaciones. |
| **Integración React** | Vitest + React Testing Library | Componentes, hooks y las seis páginas React: catálogo, detalle, acceso, paneles, formularios, pestañas y roles. |
| **End-to-End** | Playwright | Flujos completos en navegador: navegación, filtros, login, reserva, paneles y ausencia de errores en consola. |
| **Cobertura** | Vitest + V8 | Umbral mínimo del 85 %; resultado actual aproximado: **99,7 % en líneas** y **92,2 % en ramas**. |

Actualmente se ejecutan **177 pruebas unitarias/de integración** y **22 pruebas E2E**, además del build de producción y la revisión de estilos con Stylelint.

## Idea para cerrar la exposición

Petcare está construido como una aplicación React multipágina con una arquitectura por capas: la interfaz se separa de los datos y de las reglas de negocio. Esa separación permite reutilizar la misma lógica en todas las vistas y verificarla con pruebas automatizadas, desde funciones puras hasta flujos completos de reserva en el navegador.

## Credenciales para la demo

- **Familia:** `lucia@petcare.com` / `Petcare123!`
- **Profesional:** `ana@petcare.com` / `Petcare123!`
