/** @type {import('next').NextConfig} */
const packageJson = require('./package.json')

const nextConfig = {
  // Version del build leida de package.json en tiempo de build: el workflow
  // Release actualiza package.json.version antes de construir la imagen, por
  // lo que coincide con el tag vX.Y.Z desplegado.
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
  // Imagen autonoma: el contenedor arranca con node server.js sin instalar
  // dependencias en runtime.
  output: 'standalone',
  // Enable static file serving from the public directory
  images: {
    unoptimized: true
  },
  // Configure static file serving
  assetPrefix: '',
  basePath: '',
  // Fix workspace root detection warning
  outputFileTracingRoot: __dirname
}

module.exports = nextConfig
