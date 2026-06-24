import * as fs from 'fs'
import * as path from 'path'
import { convertHtmlToElementor } from '../src/converter'

jest.setTimeout(60000)

async function convertFirst(html: string) {
  const result = await convertHtmlToElementor(html, 'Test')
  expect(result.success).toBe(true)
  expect(result.template).toBeDefined()
  return result.template!.content[0] as any
}

describe('HTML to Elementor conversion', () => {
  test('TEST 1 - Heading conversion', async () => {
    const widget = await convertFirst('<h1 style="font-size:48px; color:#333;">Hello</h1>')
    expect(widget.widgetType).toBe('heading')
    expect(widget.settings.title).toBe('Hello')
    expect(widget.settings.header_size).toBe('h1')
    expect(widget.settings.typography_font_size.size).toBe(48)
  })

  test('TEST 2 - Button detection', async () => {
    const widget = await convertFirst(
      '<a href="/go" style="background:#ff0000; padding:12px 24px; color:white;">Click</a>'
    )
    expect(widget.widgetType).toBe('button')
    expect(widget.settings.text).toBe('Click')
    expect(widget.settings.link.url).toBe('/go')
  })

  test('TEST 3 - Image conversion', async () => {
    const widget = await convertFirst('<img src="hero.jpg" alt="Hero">')
    expect(widget.widgetType).toBe('image')
    expect(widget.settings.image.url).toBe('hero.jpg')
    expect(widget.settings.image.alt).toBe('Hero')
  })

  test('TEST 4 - Container with children', async () => {
    const widget = await convertFirst(
      '<div style="display:flex; gap:20px;"><h2>Title</h2><p>Text</p></div>'
    )
    expect(widget.elType).toBe('container')
    expect(widget.elements.length).toBe(2)
    expect(widget.elements[0].widgetType).toBe('heading')
    expect(widget.elements[1].widgetType).toBe('text-editor')
  })

  test('TEST 5 - Full page conversion', async () => {
    const html = fs.readFileSync(
      path.join(__dirname, 'samples', 'chatgpt-sample.html'),
      'utf8'
    )
    const result = await convertHtmlToElementor(html, 'ChatGPT Sample')
    expect(result.success).toBe(true)
    expect(result.template!.content.length).toBeGreaterThan(0)
    expect(result.meta!.element_count).toBeGreaterThan(3)
  })
})
