import { FastifyInstance } from 'fastify'
import * as fs from 'fs'
import * as path from 'path'
import { convertHtmlToElementor } from '../converter'

const MAX_HTML_BYTES = 5 * 1024 * 1024 // 5MB
const FEEDBACK_FILE = path.join(process.cwd(), 'feedback-log.json')

interface ConvertBody {
  html: string
  title: string
  domain?: string
}

interface FeedbackBody {
  html: string
  issue: string
  domain?: string
}

/** Register every API route on the provided Fastify instance. */
export async function registerRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/health', async () => {
    return { status: 'ok', version: '1.0.0', timestamp: Date.now() }
  })

  app.post<{ Body: ConvertBody }>('/api/convert', async (request, reply) => {
    const { html, title, domain } = request.body || ({} as ConvertBody)

    if (!html || !html.trim()) {
      return reply.code(400).send({ success: false, error: 'html is required and cannot be empty' })
    }

    if (Buffer.byteLength(html, 'utf8') > MAX_HTML_BYTES) {
      return reply.code(413).send({ success: false, error: 'html exceeds 5MB limit' })
    }

    const startedAt = Date.now()
    const result = await convertHtmlToElementor(html, title || 'Untitled')
    const durationMs = Date.now() - startedAt

    // Structured conversion log: timestamp, domain, element_count, duration_ms.
    request.log.info(
      {
        event: 'conversion',
        timestamp: new Date().toISOString(),
        domain: domain || 'unknown',
        success: result.success,
        element_count: result.meta ? result.meta.element_count : 0,
        duration_ms: durationMs
      },
      'html-to-elementor conversion'
    )

    return reply.send(result)
  })

  app.post<{ Body: FeedbackBody }>('/api/feedback', async (request, reply) => {
    const { html, issue, domain } = request.body || ({} as FeedbackBody)

    let log: any[] = []
    try {
      if (fs.existsSync(FEEDBACK_FILE)) {
        log = JSON.parse(fs.readFileSync(FEEDBACK_FILE, 'utf8'))
        if (!Array.isArray(log)) log = []
      }
    } catch {
      log = []
    }

    log.push({
      html: (html || '').substring(0, 2000),
      issue: issue || '',
      domain: domain || '',
      timestamp: Date.now()
    })

    fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(log, null, 2))
    return reply.send({ success: true })
  })
}
