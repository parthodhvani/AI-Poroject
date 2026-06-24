import Fastify, { FastifyReply, FastifyRequest } from 'fastify'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import { registerRoutes } from './routes'

const PORT = Number(process.env.PORT) || 3000
const API_KEY = process.env.API_KEY || ''
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

// Paths that never require an API key.
const PUBLIC_PATHS = new Set(['/api/health', '/'])

function getClientIp(request: FastifyRequest): string {
  const fwd = request.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim()
  }
  return request.ip
}

async function start(): Promise<void> {
  const app = Fastify({
    logger: true,
    bodyLimit: 10 * 1024 * 1024, // 10mb
    connectionTimeout: 120000,
    trustProxy: true
  })

  // ---- CORS ----
  // If ALLOWED_ORIGINS is set, restrict to that list; otherwise allow all.
  await app.register(cors, {
    origin: ALLOWED_ORIGINS.length > 0 ? ALLOWED_ORIGINS : '*'
  })

  // ---- Rate limiting: 30 requests / minute / IP ----
  await app.register(rateLimit, {
    max: 30,
    timeWindow: '1 minute',
    keyGenerator: (request) => getClientIp(request)
  })

  // ---- API key authentication ----
  // When API_KEY is set, all non-public routes require a matching
  // `Authorization: Bearer <key>` header. When unset, the server runs in
  // open development mode.
  app.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    ;(request as any)._startTime = Date.now()

    if (!API_KEY) return
    if (request.method === 'OPTIONS') return
    if (PUBLIC_PATHS.has(request.url.split('?')[0])) return

    const header = request.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
    if (token !== API_KEY) {
      reply.code(401).send({ success: false, error: 'Unauthorized: invalid or missing API key' })
    }
  })

  // ---- Per-request logging with duration ----
  app.addHook('onResponse', async (request, reply) => {
    const start = (request as any)._startTime || Date.now()
    const duration = Date.now() - start
    request.log.info(
      `[${new Date().toISOString()}] ${request.method} ${request.url} -> ${reply.statusCode} (${duration}ms)`
    )
  })

  await registerRoutes(app)

  try {
    await app.listen({ port: PORT, host: '0.0.0.0' })
    app.log.info(
      `html-to-elementor API listening on port ${PORT} ` +
        `(auth: ${API_KEY ? 'enabled' : 'disabled'}, ` +
        `cors: ${ALLOWED_ORIGINS.length > 0 ? ALLOWED_ORIGINS.join(', ') : '*'})`
    )
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
