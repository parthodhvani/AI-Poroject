import { classifyElement } from './classifier/element-classifier'
import { mapCssToControls } from './mapper/css-mapper'
import { parseHtml } from './parser/dom-parser'
import {
  buildTemplate,
  countElements,
  extractFonts
} from './generator/template-builder'
import { generateContainer, generateWidget } from './generator/widget-generator'
import {
  ClassifiedElement,
  ConversionResult,
  ElementorContainer,
  ElementorWidget
} from './types/interfaces'

/**
 * Recursively turn a classified element (and its children) into Elementor
 * widgets/containers, mapping CSS to controls along the way.
 */
function processClassified(
  classified: ClassifiedElement
): ElementorWidget | ElementorContainer {
  classified.controls = mapCssToControls(
    classified.parsedElement.computedStyles,
    classified.widgetType
  )

  if (classified.widgetType === 'container') {
    const processedChildren = classified.children.map((child) => processClassified(child))
    return generateContainer(classified, processedChildren)
  }

  return generateWidget(classified)
}

/**
 * Convert an arbitrary HTML document into a native Elementor page template.
 */
export async function convertHtmlToElementor(
  html: string,
  title: string
): Promise<ConversionResult> {
  const startTime = Date.now()

  try {
    if (!html || !html.trim()) {
      return { success: false, error: 'HTML input is empty' }
    }

    const fonts = extractFonts(html)

    const parsed = await parseHtml(html)

    const generatedElements = parsed.map((element) => {
      const classified = classifyElement(element)
      return processClassified(classified)
    })

    const template = buildTemplate(generatedElements, title || 'Untitled', fonts)

    return {
      success: true,
      template,
      meta: {
        element_count: countElements(generatedElements),
        font_count: fonts.length,
        conversion_time_ms: Date.now() - startTime
      }
    }
  } catch (error: any) {
    return {
      success: false,
      error: error && error.message ? error.message : String(error)
    }
  }
}
