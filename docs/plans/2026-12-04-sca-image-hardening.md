# 2026-12-04 — SCA: limpiar los hallazgos de la imagen publicada

**Fecha:** 2026-12-04
**Herramienta / modelo:** OpenCode (DeepSeek V4.1 Flash)
**Origen:** cron `SCA (Syft + Grype)` fallando en el job *Imagen publicada*
(run 47271039789). El job del repositorio ya pasaba: los hallazgos eran de la
imagen Docker, no de las dependencias declaradas.

## Estado

**done** (PR #311, release v0.3.2).

## Qué fallaba

`isidromerayo/frontend-react-tfg:latest` se construyó con
`node:24-alpine@sha256:116b800c…`. Grype reportó 1 `CRITICAL` + 46 `HIGH` con
parche: `libssl3`/`libcrypto3` (apk) y el árbol npm embebido de la imagen
(`tar@7.5.22`, `undici@6.28.0`, `brace-expansion@5.0.9`). El cron escanea la
imagen ya publicada, así que seguía fallando cada día.

## Cambios

| Archivo | Cambio |
|---------|--------|
| `Dockerfile` | Ambos `FROM` al digest actual de `node:24-alpine` (`da569d43…`). Runtime: `RUN apk upgrade --no-cache` + retirada de `npm`/`npx`/`corepack` (el runtime solo ejecuta `node server.js`; su árbol embebido `tar`/`glob`/`minimatch` no tiene npm parcheado todavía). |
| `docs/security/sca-tooling.md` | Nota sobre el `apk upgrade` y la retirada de npm del runtime. |

## Verificación

- `podman build` de la imagen final: OK.
- `grype podman:localhost/<imagen> --config .grype.yaml --only-fixed --fail-on high`
  → exit 0 (0 hallazgos con parche). Sin la retirada de npm quedaban 19 `HIGH`.
- Smoke test: el contenedor responde HTTP 200 en `:8080`; `npm`/`corepack` ausentes.

## Decisiones

- No se añaden excepciones a `.grype.yaml`: el SO se corrige con parches Alpine y
  el npm embebido se elimina (no hay versión de npm publicada que lo corrija:
  11.21.3 sigue fijando `tar@7.5.22`).
- Se actualiza el digest de la base en la etapa de build aunque no se escanea:
  evita partir de un `node:24-alpine` obsoleto.

## Resultado

PR fusionada (squash) y release v0.3.2 publicada: `latest` y `0.3.2` comparten
digest. `sca.yml` por `workflow_dispatch` sobre `main` → job *Imagen publicada*
en **success** (antes: 1 `CRITICAL` + 46 `HIGH`).
