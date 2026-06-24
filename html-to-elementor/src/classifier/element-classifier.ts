import {
  ClassifiedElement,
  ElementorWidgetType,
  ParsedElement,
  WidgetMetadata
} from '../types/interfaces'
import { isTransparent, parsePixelValue } from '../parser/style-resolver'

const BLOCK_TAGS = new Set([
  'div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside',
  'ul', 'ol', 'li', 'table', 'form', 'figure', 'p', 'h1', 'h2', 'h3',
  'h4', 'h5', 'h6', 'hr', 'blockquote'
])

const CONTAINER_TAGS = new Set([
  'div', 'section', 'article', 'main', 'header', 'footer', 'nav'
])

function hasBlockChildren(element: ParsedElement): boolean {
  return element.children.some((child) => BLOCK_TAGS.has(child.tag))
}

function hasBorder(element: ParsedElement): boolean {
  const { borderStyle, borderWidth } = element.computedStyles
  return borderStyle !== 'none' && borderStyle !== '' && parsePixelValue(borderWidth) > 0
}

/**
 * Classify a single parsed element into an Elementor widget type using a
 * deterministic, ordered rule set. Containers recurse into children.
 */
export function classifyElement(element: ParsedElement): ClassifiedElement {
  const tag = element.tag
  const attrs = element.attributes
  const metadata: WidgetMetadata = {}
  let widgetType: ElementorWidgetType
  let children: ClassifiedElement[] = []

  // RULE 1 - Heading
  if (/^h[1-6]$/.test(tag)) {
    widgetType = 'heading'
    metadata.headingLevel = parseInt(tag.substring(1), 10)
    metadata.text = element.textContent

  // RULE 2 - Image
  } else if (tag === 'img') {
    widgetType = 'image'
    metadata.src = attrs.src || ''
    metadata.alt = attrs.alt || ''

  // RULE 3 - Video (YouTube / Vimeo)
  } else if (
    tag === 'iframe' &&
    /(youtube\.com|youtu\.be|vimeo\.com)/.test(attrs.src || '')
  ) {
    widgetType = 'video'
    metadata.src = attrs.src || ''
    metadata.videoType = /vimeo\.com/.test(attrs.src || '') ? 'vimeo' : 'youtube'

  // RULE 4 - Video (HTML5)
  } else if (tag === 'video') {
    widgetType = 'video'
    const sourceChild = element.children.find((c) => c.tag === 'source')
    metadata.src = attrs.src || (sourceChild ? sourceChild.attributes.src : '') || ''
    metadata.videoType = 'hosted'

  // RULE 5 - Button (anchor styled as a button)
  } else if (
    tag === 'a' &&
    (
      !isTransparent(element.computedStyles.backgroundColor) ||
      hasBorder(element) ||
      (parsePixelValue(element.computedStyles.paddingTop) > 8 &&
        parsePixelValue(element.computedStyles.paddingLeft) > 12)
    )
  ) {
    widgetType = 'button'
    metadata.href = attrs.href || ''
    metadata.text = element.textContent

  // RULE 6 - Button (button tag)
  } else if (tag === 'button') {
    widgetType = 'button'
    metadata.text = element.textContent

  // RULE 7 - Divider
  } else if (tag === 'hr') {
    widgetType = 'divider'

  // RULE 8 - Icon List
  } else if (
    (tag === 'ul' || tag === 'ol') &&
    element.children.filter((c) => c.tag === 'li').length > 0 &&
    element.children
      .filter((c) => c.tag === 'li')
      .every((li) => li.textContent.length < 60)
  ) {
    widgetType = 'icon-list'

  // RULE 9 - Text Editor (paragraph)
  } else if (tag === 'p') {
    widgetType = 'text-editor'
    metadata.rawHtml = element.innerHTML

  // RULE 10 - Text Editor (div/span with only text)
  } else if ((tag === 'div' || tag === 'span') && !hasBlockChildren(element) && element.textContent) {
    widgetType = 'text-editor'
    metadata.rawHtml = element.innerHTML || element.textContent

  // RULE 11 - Container
  } else if (CONTAINER_TAGS.has(tag) && hasBlockChildren(element)) {
    widgetType = 'container'
    children = element.children.map((child) => classifyElement(child))

  // RULE 12 - HTML Fallback
  } else {
    widgetType = 'html'
    metadata.rawHtml = element.innerHTML || element.textContent
  }

  return {
    widgetType,
    parsedElement: element,
    controls: {},
    children,
    metadata
  }
}
