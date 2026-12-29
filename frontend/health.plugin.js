/**
 * Plugin de Vite para el Health Check del frontend.
 * Expone GET /health en desarrollo y en preview, sin pasar por React Router.
 */

const HEALTH_PATH = '/health'
const HEALTH_BODY = JSON.stringify({
  status: 'ok',
  service: 'frontend',
})

/** Responde el Health Check si la request es GET /health. */
function healthMiddleware(req, res, next) {
  const pathname = req.url?.split('?')[0]

  if (req.method !== 'GET' || pathname !== HEALTH_PATH) {
    next()
    return
  }

  res.statusCode = 200
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(HEALTH_BODY)
}

/** Registra el middleware antes del fallback SPA de Vite. */
function attachHealthMiddleware(server) {
  server.middlewares.use(healthMiddleware)
}

export function healthPlugin() {
  return {
    name: 'time-tracker-health',
    configureServer: attachHealthMiddleware,
    configurePreviewServer: attachHealthMiddleware,
  }
}
