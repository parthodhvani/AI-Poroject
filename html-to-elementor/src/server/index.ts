import Fastify from 'fastify'
import cors from '@fastify/cors'
import { registerRoutes } from './routes'

const PORT = Number(process.env.PORT) || 3000

async function start(): Promise<void> {
  const app = Fastify({
    logger: true,
    bodyLimit: 10 * 1024 * 1024, // 10mb
    connectionTimeout: 120000
  })

  await app.register(cors, { origin: '*' })

  // Log every request with timestamp and duration.
  app.addHook('onRequest', async (request) => {
    ;(request as any)._startTime = Date.now()
  })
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
    app.log.info(`html-to-elementor API listening on port ${PORT}`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
