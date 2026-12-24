# 2026-12-24 — Fix React #361: compra y carga de mis cursos

**Fecha:** 2026-12-24
**Herramienta / modelo:** OpenCode (DeepSeek V4.1 Flash 1214)
**Origen:** revisión solicitada de la incidencia `TFG_UNIR-react#361` y del flujo de compra de React/Next.js.

## Estado

**done** — implementado en la rama `fix/361-mis-cursos-compra` (pendiente de PR).

## Objetivo

Corregir la compra de cursos y la carga de `Mis cursos` en React/Next.js:

- registrar la compra en `POST /api/usuarios/{id}/misCursosComprados` con cuerpo `text/uri-list`;
- aceptar la respuesta plana (`Curso[]`) del backend en `Mis cursos`, manteniendo compatibilidad HAL;
- sustituir los `getServerSideProps` que leían `localStorage` en servidor por una redirección de sesión en cliente;
- cubrir los flujos con tests Jest y verificar la accesibilidad antes de abrir la PR.

## Cambios

| Archivo | Cambio |
|---------|--------|
| `pages/carrito.tsx` | Envía la compra con una URI por línea y `Content-Type: text/uri-list`, deduplica ids, vacía el carrito y navega solo tras éxito; muestra error y conserva el carrito si falla; deshabilita el botón durante la petición. |
| `pages/mis-cursos.tsx` | `extraerCursos()` acepta array plano y `_embedded.cursos`; el guard de sesión se ejecuta en cliente con `router.push('/acceso')`; se elimina `getServerSideProps`. |
| `pages/mis-datos.tsx` | Guard de sesión en cliente; se elimina `getServerSideProps`. |
| `__tests__/pages/carrito.spec.tsx` | Mock de `utils/api`, tests de compra, deduplicación, error, cancelación, doble submit y sesión ausente. |
| `__tests__/pages/mis-cursos.spec.tsx` | Tests de respuesta plana, HAL, vacío, error con reintento y redirección sin token/usuario. |
| `__tests__/pages/mis-datos.spec.tsx` | Tests de render con sesión y redirección sin token. |

## Verificación

- `pnpm lint`: OK.
- `pnpm test-headless`: 30 suites, 208 tests, OK; cobertura global 96.5 % líneas / 84.75 % ramas.
- `pnpm cypress:component --browser chrome`: 16 tests, OK.
- `pnpm build`: OK.
- `pnpm a11y` con backend en `:8080` y `pnpm dev` en `:3000`: 8/8 URLs, 0 errores.
- Backend Podman y servidor de desarrollo detenidos tras la verificación.

## Resultado

Corrección preparada para PR en `fix/361-mis-cursos-compra`; la issue #361 queda pendiente de enlazar/cerrar con la PR.
