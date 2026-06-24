import {
  ElementorContainer,
  ElementorTemplate,
  ElementorWidget
} from '../types/interfaces'

/**
 * Wrap generated top-level elements into a complete Elementor page template.
 */
export function buildTemplate(
  elements: (ElementorWidget | ElementorContainer)[],
  title: string,
  fonts: string[]
): ElementorTemplate {
  return {
    content: elements,
    page_settings: {
      fonts,
      background_color: '#ffffff'
    },
    version: '0.4',
    title,
    type: 'page'
  }
}

/** Recursively count every widget, descending into containers. */
export function countElements(
  elements: (ElementorWidget | ElementorContainer)[]
): number {
  let count = 0
  for (const el of elements) {
    count += 1
    if (el.elType === 'container' && Array.isArray(el.elements) && el.elements.length > 0) {
      count += countElements(el.elements as (ElementorWidget | ElementorContainer)[])
    }
  }
  return count
}

/**
 * Discover the fonts referenced by an HTML document: Google Fonts links and
 * inline font-family declarations. Returns a de-duplicated list.
 */
export function extractFonts(html: string): string[] {
  const fonts = new Set<string>()

  const googleLinkRegex = /fonts\.googleapis\.com\/css2?\?([^"'\s>]+)/g
  let match: RegExpExecArray | null
  while ((match = googleLinkRegex.exec(html)) !== null) {
    const params = match[1]
    const familyRegex = /family=([^&:]+)/g
    let fam: RegExpExecArray | null
    while ((fam = familyRegex.exec(params)) !== null) {
      const name = decodeURIComponent(fam[1].replace(/\+/g, ' ')).trim()
      if (name) fonts.add(name)
    }
  }

  const inlineFontRegex = /font-family\s*:\s*([^;"'}]+)/gi
  let inline: RegExpExecArray | null
  while ((inline = inlineFontRegex.exec(html)) !== null) {
    const primary = inline[1].split(',')[0].replace(/['"]/g, '').trim()
    const lower = primary.toLowerCase()
    const generic = ['sans-serif', 'serif', 'monospace', 'inherit', 'initial', 'unset', 'cursive', 'system-ui']
    if (primary && !generic.includes(lower)) {
      fonts.add(primary)
    }
  }

  return Array.from(fonts)
}
