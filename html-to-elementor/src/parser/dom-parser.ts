import { chromium } from 'playwright'
import { ParsedElement } from '../types/interfaces'

const SKIP_TAGS = ['script', 'style', 'meta', 'link', 'head', 'noscript', 'br']

/**
 * Load HTML in a real headless Chromium instance and extract every element
 * together with its fully computed styles, producing a recursive tree.
 */
export async function parseHtml(html: string): Promise<ParsedElement[]> {
  // In hosted/Docker environments a system Chromium can be provided via
  // PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH; otherwise Playwright's bundled
  // browser is used.
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
  const browser = await chromium.launch({ headless: true, executablePath })
  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle' })

    const tree = await page.evaluate((skipTags: string[]) => {
      const skip = new Set(skipTags)

      function walk(element: Element): any {
        const cs = window.getComputedStyle(element)

        const computedStyles = {
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          fontFamily: cs.fontFamily,
          fontStyle: cs.fontStyle,
          textDecoration: cs.textDecorationLine || cs.textDecoration,
          textTransform: cs.textTransform,
          lineHeight: cs.lineHeight,
          letterSpacing: cs.letterSpacing,
          textAlign: cs.textAlign,
          color: cs.color,
          paddingTop: cs.paddingTop,
          paddingRight: cs.paddingRight,
          paddingBottom: cs.paddingBottom,
          paddingLeft: cs.paddingLeft,
          marginTop: cs.marginTop,
          marginRight: cs.marginRight,
          marginBottom: cs.marginBottom,
          marginLeft: cs.marginLeft,
          backgroundColor: cs.backgroundColor,
          backgroundImage: cs.backgroundImage,
          backgroundSize: cs.backgroundSize,
          backgroundPosition: cs.backgroundPosition,
          borderWidth: cs.borderTopWidth,
          borderStyle: cs.borderTopStyle,
          borderColor: cs.borderTopColor,
          borderRadius: cs.borderTopLeftRadius,
          display: cs.display,
          flexDirection: cs.flexDirection,
          justifyContent: cs.justifyContent,
          alignItems: cs.alignItems,
          gap: cs.gap || cs.rowGap,
          width: cs.width,
          height: cs.height,
          maxWidth: cs.maxWidth,
          minHeight: cs.minHeight,
          position: cs.position
        }

        const attributes: Record<string, string> = {}
        for (const attr of Array.from(element.attributes)) {
          attributes[attr.name] = attr.value
        }

        const children: any[] = []
        for (const child of Array.from(element.children)) {
          const tag = child.tagName.toLowerCase()
          if (skip.has(tag)) continue
          children.push(walk(child))
        }

        return {
          tag: element.tagName.toLowerCase(),
          id: element.id || '',
          classes: element.className && typeof element.className === 'string'
            ? element.className.split(/\s+/).filter(Boolean)
            : [],
          attributes,
          computedStyles,
          textContent: (element.textContent || '').trim(),
          innerHTML: element.innerHTML,
          children
        }
      }

      const body = document.body
      const result: any[] = []
      for (const child of Array.from(body.children)) {
        const tag = child.tagName.toLowerCase()
        if (skip.has(tag)) continue
        result.push(walk(child))
      }
      return result
    }, SKIP_TAGS)

    return tree as ParsedElement[]
  } finally {
    await browser.close()
  }
}
