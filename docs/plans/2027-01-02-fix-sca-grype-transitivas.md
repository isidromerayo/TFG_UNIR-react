# 2027-01-02 — SCA: actualizar overrides de `js-yaml` y `ws` tras nuevos advisories

**Fecha:** 2027-01-02
**Herramienta / modelo:** OpenCode (DeepSeek V4.1 Flash)
**Origen:** cron `SCA (Syft + Grype)` fallando en el job *SBOM + Grype (repositorio)*
(run 53289375840, también 53137954413 y 52960855222). El job *Imagen publicada* pasó.

## Diagnóstico

El 2026-12-31 se publicaron advisories nuevos en el paquete `js-yaml` y `ws` que la base de
vulnerabilidades de Grype incorporó el mismo día. El gate del repositorio escanea el
`pnpm-lock.yaml` con `--fail-on high --only-fixed` y detecta:

| Severidad | Paquete | Versión en lock | Advisory | Versión corregida |
| --- | --- | --- | --- | --- |
| HIGH | `js-yaml` | 3.15.2 | GHSA-2xrw-5p2q-h55j | 3.15.3 |
| HIGH | `js-yaml` | 4.3.2 | GHSA-2xrw-5p2q-h55j | 4.3.3 |
| HIGH | `ws` | 8.23.1 | GHSA-rx28-c24h-x234 / GHSA-w7p6-25gg-jppr | 8.23.2 |
| HIGH | `ws` | 8.23.1 | GHSA-25qv-j4h4-x525 / GHSA-8862-65x6-997w | 8.23.4 |

Causa: los overrides existentes (`js-yaml@>=4.0.0 <4.3.0` → `^4.3.2`,
`js-yaml@>=3.0.0 <3.15.2` → `^3.15.2`, `ws: >=8.23.0`) están satisfechos por las versiones
ya bloqueadas en `pnpm-lock.yaml`; pnpm no re-resuelve una dependencia si la versión fijada
sigue cumpliendo el rango, aunque haya salidas versiones corregidas (js-yaml 3.15.3/4.3.3
el 2026-12-06; ws 8.23.4 el 2026-12-18).

Rutas en el árbol:

- `js-yaml@3.15.2` ← `@istanbuljs/load-nyc-config` (dev, vía Jest/nyc)
- `js-yaml@4.3.2` ← `@cypress/code-coverage` y `@eslint/eslintrc` (dev)
- `ws@8.23.1` ← `jsdom` y `puppeteer-core` (dev)
- `ws@8.23.4` ← `chrome-remote-interface` (ya corregida, sin hallazgo)

El informe incluye además hallazgos MEDIUM/LOW con versión corregida, pero no bloquean el gate
(`severity-cutoff: high`) y varios exigen saltos de major (`css-what` 6→8, `glob` 14→15); se
dejan fuera de este arreglo.

## Cambios

| Archivo | Cambio |
| --- | --- |
| `package.json` | Overrides `js-yaml@>=4.0.0 <4.3.3` → `^4.3.3`, `js-yaml@>=3.0.0 <3.15.3` → `^3.15.3`, `ws` → `>=8.23.4` |
| `pnpm-lock.yaml` | Regenerado con `pnpm install --no-frozen-lockfile` para forzar la re-resolución de las versiones corregidas |
| `docs/plans/2027-01-02-fix-sca-grype-transitivas.md` | Este registro |

## Verificación

1. `pnpm install --frozen-lockfile` → OK («Lockfile is up to date»).
2. `pnpm why js-yaml` → `js-yaml@3.16.1` y `js-yaml@4.4.1` (únicas versiones; sin 3.15.2 ni 4.3.2);
   `pnpm why ws` → `ws@8.23.4` únicamente.
3. SBOM + Grype local (`--only-fixed --fail-on high`) → exit 0, sin hallazgos HIGH/CRITICAL
   (quedan 18 MEDIUM/LOW con parche, fuera del gate).
4. `pnpm lint` → OK.
5. `pnpm test-headless` → 30 suites / 208 tests, cobertura OK.
6. `pnpm cypress:component` → 16/16 tests.
7. `pnpm build` → OK.
8. `pnpm audit --prod` → sin vulnerabilidades; `pnpm security:accepted` → OK.
9. `pnpm a11y` con backend en `:8080` (imagen `spring-backend-tfg:latest` + semilla
   Postgres) y `pnpm dev` en `:3000` → **8/8 URLs, 0 errores**.

## Decisiones de diseño

- Se suben los overrides y se re-lockea en lugar de tocar dependencias directas: `js-yaml` y
  `ws` son transitivas de herramientas de desarrollo y no tienen bump directo disponible.
- `ws` se fija a `>=8.23.4` porque cuatro advisories HIGH exigen como mínimo 8.23.4 (los dos
  primeros se corrigen en 8.23.2).
- No se añaden excepciones a `.grype.yaml`: todas las vulnerabilidades HIGH tienen parche.

## Estado

- [x] planned
- [x] in progress
- [x] done
