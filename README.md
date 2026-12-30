# TFG UNIR - React

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-react&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-react)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-react&metric=coverage)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-react)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-react&metric=bugs)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-react)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-react&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-react)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-react&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-react)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-react&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-react)

# Universidad Internacional de La Rioja

## Escuela Superior de Ingeniería y Tecnología 

### Grado en Ingeniería Informática

#### TFG: Frameworks frontend JavaScript: Análisis y estudio práctico

##### React

## 📅 Ciclo de Vida de Next.js y React

Este proyecto combina dos tecnologías del ecosistema React con políticas de versionado distintas:

- **Next.js** (framework) sigue **SemVer** con un **modelo LTS de dos fases**: cada versión mayor recibe soporte durante **2 años** desde su lanzamiento (Active LTS → Maintenance LTS → EOL).
- **React** (librería) sigue **SemVer** y **no publica fechas fijas de End of Life (EOL)**. La versión estable `Latest` es la recomendada para producción; las correcciones de seguridad se backportean a los mayores antiguos todavía soportados.

### Ciclo de Vida de Next.js

Next.js publica **dos canales de release**: `stable` (producción) y `canary` (pre-release diario, no apto para producción). Cada versión mayor permanece en **Active LTS** hasta el lanzamiento del siguiente mayor y luego pasa a **Maintenance LTS** (solo correcciones críticas y parches de seguridad) durante el resto de la ventana de 2 años.

| Versión | Estado | Fecha de Lanzamiento | Fin de Soporte | Última release |
|---------|--------|----------------------|----------------|----------------|
| **16.x** | **Active LTS** | 22 de Octubre 2025 | ~22 de Octubre 2027 | 16.4.5 (Noviembre 2026) |
| **15.x** | Maintenance LTS | 21 de Octubre 2024 | 21 de Octubre 2026 | 15.5.23 (Agosto 2026) |
| **14.x** | End of Life (EOL) | 26 de Octubre 2023 | 26 de Octubre 2025 | 14.2.35 (Diciembre 2025) |

### Ciclo de Vida de React

React publica **tres canales de release**: `Latest` (estable), `Canary` (pre-release) y `Experimental` (no apto para producción). No existe un modelo formal de LTS; el canal `Latest` recibe nuevas funcionalidades, correcciones y parches, y los mayores antiguos reciben solo correcciones de seguridad.

| Versión | Estado | Fecha de Lanzamiento | Última release |
|---------|--------|----------------------|----------------|
| **React 19** | **Estable / Actual** | 5 de Diciembre 2024 | 19.3.1 (Octubre 2026) |
| **React 18** | Solo correcciones de seguridad | 29 de Marzo 2022 | 18.3.1 (Abril 2024) |

### Política de Lanzamientos (SemVer)

- **Major (x)**: Cambios incompatibles. Poco frecuentes en React; aproximadamente anuales en Next.js.
- **Minor (y)**: Nuevas funcionalidades y mejoras no disruptivas.
- **Patch (z)**: Correcciones críticas y parches de seguridad.

### Cronología

```mermaid
timeline
    title Historia Reciente del Ecosistema React
    2024-10 : Next.js 15 Released
    2024-12 : React 19 Released (Actions, Forms, useOptimistic)
    2025-10 : Next.js 16 Released / React 19.2
    2026-07 : React 19.2.8 (último parche)
    2026-08 : Next.js 16.3 (Instant Navigations)
    2026-10 : React 19.3.0 / Next.js 16.3.8 (parches de seguridad)
    2026-11 : React 19.3.1 / Next.js 16.4.5 (parches)
```

### Implicaciones para este proyecto

- **Next.js 16.4.5** (Active LTS) con **React 19.3.1** (Latest) en modo **Pages Router**.
- Next.js 16.4.x está en **Active LTS**: recibe nuevas funcionalidades, correcciones y parches de seguridad. La línea 16.3.x sigue incluida en ella y ya incorporaba el parche de la vulnerabilidad crítica `GHSA-vcvr-r3jv-pc5j` (RCE en `next/og` ImageResponse); 16.4.x son parches posteriores sobre esa base.
- React 19.3.1 es la versión `Latest` estable (parche del protocolo de transporte de React Server Components, no usado por este proyecto): recibe nuevas funcionalidades y parches de seguridad.
- Node.js 24.24.0 cumple el requisito mínimo de Next.js 16 (Node.js 20.9+).
- **Fuentes oficiales**: [Next.js Support Policy](https://nextjs.org/support-policy) · [React versioning policy](https://react.dev/community/versioning-policy)

## 🚀 Descripción

Aplicación web frontend desarrollada en React con Next.js para un sistema de gestión de cursos online.

> 📊 **Estado de Cobertura**: El proyecto mantiene un objetivo de cobertura superior al **80% en código nuevo**, validado a través de SonarQube, utilizando una combinación de Jest para lógica/estructura y Cypress para componentes críticos y flujos E2E.

## 🚀 Tecnologías

- **Framework**: Next.js 16.4.5
- **Librería**: React 19.3.1
- **Lenguaje**: TypeScript 5.9.3
- **Package Manager**: pnpm
- **State Management**: Zustand 5.0.16
- **Forms**: React Hook Form 7.91.0 + Yup 1.7.1
- **HTTP Client**: Axios 1.21.0
- **UI/Alerts**: SweetAlert2 11.26.26
- **Testing**: Jest + Testing Library, Cypress

## 📦 Instalación

### Prerequisitos

- Node.js 24.24.0 (LTS Krypton)
- pnpm 10.x o superior

### Instalar pnpm

```bash
npm install -g pnpm
```

### Instalar Dependencias

```bash
pnpm install
```

## 🛠️ Desarrollo

### Servidor de Desarrollo

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Build de Producción

```bash
pnpm build
```

### Servidor de Producción

```bash
pnpm start
```

### Imagen Docker y despliegue

La imagen de producción se construye con `Dockerfile` (build de Next.js con pnpm y
`output: 'standalone'`; runtime `node:24-alpine` no privilegiado, usuario `node`, puerto
`8080`):

```bash
docker build -t isidromerayo/frontend-react-tfg:0.3.2 .
docker run --rm -p 8080:8080 isidromerayo/frontend-react-tfg:0.3.2
```

La URL de la API (`NEXT_PUBLIC_API_URL`) se inlinea en la build con
`https://tfg-api.estilolibre.eu/api`. El workflow `Release` publica
`isidromerayo/frontend-react-tfg:<version>` y `:latest` en Docker Hub, crea el tag y la
GitHub Release. El workflow `Deploy to Coolify` (`.github/workflows/deploy.yml`) conecta
por Tailscale, actualiza el tag de la aplicación y lanza el despliegue en Coolify
(`https://tfg-react.estilolibre.eu`). Si faltan los secretos de Tailscale o Coolify, el
poller de la LAN sigue como respaldo.

### Linter

```bash
pnpm lint
```

## 🧪 Testing

### Tests Unitarios

```bash
# Con watch mode
pnpm test

# Headless (CI/CD)
pnpm test-headless

# Con coverage
pnpm test-headless-cc
```

### Tests E2E & Componentes (Cypress)

```bash
# Interactivo (E2E)
pnpm run cypress:open

# Headless (E2E)
pnpm run cypress:run

# Interactivo (Componentes)
pnpm run cypress:component:open

# Headless (Componentes)
pnpm run cypress:component
```

## ♿ a11y: Auditoría de accesibilidad (pa11y)

Audita la app en marcha contra **WCAG 2.2 AA** (`standard: WCAG2AA` en `.pa11yci`) con los dos runners de pa11y (`htmlcs` + `axe` — axe es el que detecta contraste de color, como las extensiones de navegador).

```bash
pnpm dev                # 1. servidor en http://localhost:3000
pnpm a11y               # 2. audita las rutas públicas listas en .pa11yci
```

- Stack: `pa11y@10` + `pa11y-ci@5` + `pa11y-ci-reporter-html@9`. Node ≥ 22.13 requerido (engines del paquete).
- Informes: `reports/a11y/` (gitignored) — resumen `index.html` + un HTML por URL + `report.json`.
- URLs auditadas: `/`, `/categorias`, `/categoria/2`, `/curso/12`, `/carrito`, `/acceso`, `/registro` y `/ruta-inexistente`.
- `/categorias`, `/categoria/:id` y `/curso/:id` necesitan el backend Spring Boot en `:8080` para pintar datos reales; `/categoria/2` y `/curso/12` asumen las filas del dataset semilla local (`recursos/db/postgresql/` en el workspace). Ajusta `.pa11yci` si tu dataset difiere.
- Chrome: puppeteer no descarga navegador en este proyecto (postinstall bloqueado), así que `.pa11yci` apunta `chromeLaunchConfig.executablePath` a `/usr/bin/google-chrome-stable`. Para una ejecución puntual `pnpm exec pa11y <url>`, exporta `PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable` (la CLI de pa11y no lee `.pa11yci`).
- Los informes HTML los genera `pa11y-ci-reporter-html` (el reporter compatible con pa11y-ci). Ojo: `pa11y-reporter-html`, con nombre parecido, es un reporter de **pa11y** y **no** funciona dentro de `reporters` de pa11y-ci (pa11y-ci descarta los valores de retorno). La única validación fiable de la compatibilidad reporter↔pa11y-ci es ejecutar `pnpm a11y`: ningún check del pipeline de PR corre pa11y (el workflow `a11y.yml` es semanal/dispatch, no gate).
- El código de salida es distinto de cero si hay errores WCAG: es **informativo** (no hay gate en el pipeline de merge). El workflow `a11y.yml` corre la auditoría semanalmente + bajo demanda con el backend y la imagen PostgreSQL del proyecto en contenedor (PoC: la BD arranca sin los datos semilla hasta que publiquemos una imagen de BD con dataset — en CI las rutas dinámicas se auditan en estado "sin datos"; el audit completo con datos reales es el local), sube `reports/a11y/` como artifact y publica el resumen en el Step Summary; solo se pone rojo si falla el toolchain, no si hay issues.
- Referencia completa (opciones de `.pa11yci`, política de upgrade del árbol pa11y): [docs/accessibility.md](./docs/accessibility.md).

## 📁 Estructura del Proyecto

```
TFG_UNIR-react/
├── components/          # Componentes reutilizables
├── pages/              # Páginas (routing automático)
│   ├── api/           # API routes
│   ├── busqueda/      # Búsqueda de cursos
│   ├── categoria/     # Vista de categoría
│   ├── curso/         # Detalle de curso
│   └── valoracion/    # Sistema de valoraciones
├── services/          # Servicios API
├── store/             # Estado global (Zustand)
├── styles/            # Estilos CSS/SCSS
├── utils/             # Utilidades
├── public/            # Assets estáticos
├── __tests__/         # Tests unitarios
└── cypress/           # Tests E2E
```

## 🔧 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm start` | Servidor de producción |
| `pnpm test` | Tests con watch mode |
| `pnpm test-headless` | Tests headless |
| `pnpm test-headless-cc` | Tests con coverage |
| `pnpm lint` | Linter de Next.js |
| `pnpm cypress:open` | Abrir Cypress interactivo (E2E) |
| `pnpm cypress:run` | Ejecutar Cypress headless (E2E) |
| `pnpm cypress:component` | Ejecutar tests de componentes (Cypress) |
| `pnpm a11y` | Auditoría de accesibilidad pa11y (htmlcs+axe, WCAG2AA) — requiere dev server en :3000 |

## 📚 Documentación

- **[AGENTS.md](./AGENTS.md)** - Contexto completo del proyecto para agentes IA
- **[docs/README.md](./docs/README.md)** - Índice general de la documentación
- **[docs/accessibility.md](./docs/accessibility.md)** - Guía de uso de pa11y (auditoría de accesibilidad, política de upgrade, job CI)
- **[docs/security/](./docs/security/)** - Registro de advisories aceptados y guía de `pnpm audit`
- **[docs/guides/nextjs-16-upgrade.md](./docs/guides/nextjs-16-upgrade.md)** - Documentación de la actualización a Next.js 16
- **[docs/guides/sonarqube-setup.md](./docs/guides/sonarqube-setup.md)** - Configuración de SonarQube y métricas
- **[docs/guides/dependency-update-guide.md](./docs/guides/dependency-update-guide.md)** - Guía de actualización de dependencias
- **[docs/guides/versioning-guide.md](./docs/guides/versioning-guide.md)** - Guía de versionado y releases
- **[docs/guides/security-setup.md](./docs/guides/security-setup.md)** - Configuración del flujo de seguridad
- **[docs/guides/quickstart-pnpm.md](./docs/guides/quickstart-pnpm.md)** - Puesta en marcha con pnpm
- **[docs/guides/checklist-equipo.md](./docs/guides/checklist-equipo.md)** - Checklist de trabajo del equipo
- **[docs/archive/](./docs/archive/)** - Documentación histórica: migración a pnpm, reportes de auditoría y PRs anteriores

## Seguridad y Mantenimiento

### Auditoría de Seguridad

```bash
# Verificar dependencias desactualizadas
pnpm outdated

# Verificar vulnerabilidades (gate de CI: solo producción)
pnpm audit --prod
```

**Estado actual**: Next.js 16.4.5 / React 19.3.1. `pnpm audit --prod` no reporta vulnerabilidades conocidas (`pnpm.overrides` mantiene los parches de dependencias transitivas: `brace-expansion`, `js-yaml`, `sharp`, `form-data`, …).

⚠️ **Importante**: `pnpm audit` vuelve a responder (el HTTP 410 ya no aplica). El gate bloqueante de CI es `pnpm audit --prod`; el audit completo (dev + prod) reporta avisos solo de desarrollo y no bloquea la PR.

Complementar con:
- `pnpm outdated` para verificar actualizaciones disponibles
- GitHub Dependabot para alertas de seguridad
- Herramientas externas como Snyk o OSV Scanner

Ver [docs/archive/AUDIT_REPORT.md](./docs/archive/AUDIT_REPORT.md) para el reporte completo.  
Ver [docs/security/security-audit-analysis.md](./docs/security/security-audit-analysis.md) para entender los límites de `pnpm audit` (no cubre todo el ecosistema).  
Ver [docs/security/accepted-advisories.md](./docs/security/accepted-advisories.md) para el registro de avisos aceptados (hoy no hay ninguno).

### Verificar Dependencias Desactualizadas

```bash
# Ver todas las dependencias desactualizadas
pnpm outdated

# Ver solo dependencias de producción
pnpm outdated --prod

# Ver en formato JSON
pnpm outdated --json
```

### Actualizar Dependencias

```bash
# Actualizar todas (respetando semver en package.json)
pnpm update

# Actualizar a últimas versiones (ignora semver)
pnpm update --latest

# Actualizar una dependencia específica
pnpm update <package>

# Actualizar dependencias interactivamente
pnpm update --interactive

# Actualizar solo dependencias de producción
pnpm update --prod
```

### Recomendaciones de Actualización

**Actualizaciones seguras** (parches y menores):
```bash
pnpm update @types/node eslint react react-dom typescript
```

**Actualizaciones mayores** (requieren revisión):
```bash
# Next.js 16 - Revisar breaking changes primero
pnpm update next eslint-config-next --latest

# Cypress 15 - Revisar changelog
pnpm update cypress --latest
```

**Después de actualizar, siempre verificar**:
```bash
pnpm lint
pnpm test-headless
pnpm build
```

## 🚀 CI/CD

### GitHub Actions

El proyecto incluye los siguientes workflows configurados en `.github/workflows/`. Todos usan **Node.js 24.24.0** (vía `actions/setup-node@v7`) y `pnpm` 10.x, y fijan las actions a commits SHA completos para builds inmutables.

#### Pipeline (node.js.yml)

Se ejecuta en push a `main` y pull requests a `main`:

1. **Checkout** - Descarga el código
2. **Setup Node.js** - Configura Node.js 24.24.0
3. **Install pnpm** - Instala pnpm 10.x
4. **Cache** - Cachea el store de pnpm para builds más rápidos
5. **Install** - Instala dependencias con `--frozen-lockfile`
6. **Lint** - Ejecuta el linter
7. **Build** - Compila el proyecto
8. **Test** - Ejecuta tests con coverage
9. **Coverage** - Fusiona reportes de cobertura (umbral ≥ 80%)
10. **SonarQube** - Análisis de calidad de código (SonarCloud)

#### Tests (tests.yml)

Ejecuta la suite de pruebas completa (Jest unitarias, tests de componentes Cypress) con fusión de cobertura, en push a `main`/`develop` y PRs.

#### CodeQL (codeql.yml)

Análisis estático de seguridad (`github/codeql-action`) con el análisis `javascript-typescript`, resultados en **Security → Code Scanning**.

#### Notify Monorepo (notify-monorepo.yml)

Envía un evento `repository_dispatch` (`submodule-updated`) al monorepo en cada push a `main` para actualizar su puntero de submódulo. Requiere el secreto `MONOREPO_DISPATCH_TOKEN` con permiso de escritura sobre `isidromerayo/TFG_UNIR-monorepo`.

#### Security Workflow (security.yml)

Auditoría de seguridad multi-herramienta (diaria 2 AM UTC, push y PRs a `main`):
- pnpm audit, npm audit, outdated check, Snyk (opcional vía `SNYK_TOKEN`) y OSV Scanner (`google/osv-scanner-action/osv-scanner-action@<sha>`, versión v2.8.1)
- Sube reportes como artifacts y crea issues/comentarios automáticos (permisos `issues: write` y `pull-requests: write`)
- Pasos con secretos protegidos con `if: env.X != ''` (los secretos no son válidos en condiciones `if:`)

#### Beneficios

- ✅ Builds reproducibles con lockfile congelado
- ✅ Instalación rápida con caché de pnpm
- ✅ Verificación automática de calidad de código
- ✅ Detección temprana de errores y vulnerabilidades

## 🔄 Migración a pnpm

Este proyecto ha sido migrado de npm a pnpm. Para más información, consulta [docs/archive/MIGRATION_TO_PNPM.md](./docs/archive/MIGRATION_TO_PNPM.md).

### Ejecutar Migración

```bash
chmod +x migrate-to-pnpm.sh
./migrate-to-pnpm.sh
```

## 🤝 Contribución

### Workflow de Desarrollo

1. Crear rama para tu feature
2. Hacer cambios
3. Ejecutar linter: `pnpm lint`
4. Ejecutar tests: `pnpm test-headless`
5. Verificar build: `pnpm build`
6. Commit y push
7. Crear Pull Request

### Checklist Pre-Commit

- [ ] ✅ Linter pasa: `pnpm lint`
- [ ] ✅ Tests pasan: `pnpm test-headless`
- [ ] ✅ Build exitoso: `pnpm build`
- [ ] ✅ Sin errores de TypeScript

## 📖 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [pnpm Documentation](https://pnpm.io/)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/)
- [React Hook Form](https://react-hook-form.com/)

## 📄 Licencia

Este proyecto es parte del TFG de UNIR - Frameworks frontend JavaScript: Análisis y estudio práctico.

---

**Versión**: 0.3.2  
**Node.js**: 24.24.0  
**Package Manager**: pnpm 10.34.9
