# syntax=docker/dockerfile:1.7

# -----------------------------------------------------------------------------
# Etapa 1: build de Next.js con pnpm (version fijada en package.json)
# -----------------------------------------------------------------------------
FROM docker.io/library/node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS build
WORKDIR /app

# corepack instala la version exacta de pnpm declarada en packageManager.
RUN corepack enable

# Copiar primero los manifiestos para que la capa de dependencias se cachee
# mientras no cambien package.json / pnpm-lock.yaml.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .

# NEXT_PUBLIC_* se inlinea en el build. Los getServerSideProps llaman a la API
# publica tambien desde el servidor; el CORS admite https://*.estilolibre.eu.
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_API_URL=https://tfg-api.estilolibre.eu/api
RUN pnpm run build

# -----------------------------------------------------------------------------
# Etapa 2: runtime Node no privilegiado con el servidor standalone de Next.js
# -----------------------------------------------------------------------------
FROM docker.io/library/node:26-alpine@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0

ARG VERSION=0.0.0
LABEL org.opencontainers.image.title="TFG UNIR React frontend"
LABEL org.opencontainers.image.version="${VERSION}"
LABEL org.opencontainers.image.description="Frontend React (Next.js) del TFG UNIR"
LABEL org.opencontainers.image.vendor="TFG UNIR"
LABEL org.opencontainers.image.licenses="MIT"

COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

# El usuario node (uid 1000) viene en la imagen base: el runtime nunca es root.
USER node

EXPOSE 8080

# 127.0.0.1 y no localhost: en Alpine localhost resuelve primero a ::1 y el
# servidor standalone escucha solo en IPv4, asi que el healthcheck fallaria.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1

CMD ["node", "server.js"]
