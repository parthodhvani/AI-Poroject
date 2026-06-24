import {
  ComputedStyles,
  ElementorControls,
  ElementorWidgetType
} from '../types/interfaces'
import {
  extractUrl,
  isTransparent,
  parseColor,
  parseFontSize,
  parsePixelValue,
  parseSpacing
} from '../parser/style-resolver'

const SYSTEM_FONT_HINTS = [
  '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'system-ui',
  'roboto', 'helvetica', 'arial', 'sans-serif', 'serif', 'monospace',
  'times new roman'
]

function isSystemFont(fontFamily: string): boolean {
  const primary = fontFamily.split(',')[0].replace(/['"]/g, '').trim().toLowerCase()
  return SYSTEM_FONT_HINTS.some((hint) => primary === hint || primary.includes(hint))
}

function spacingIsEmpty(s: { top: number; right: number; bottom: number; left: number }): boolean {
  return s.top === 0 && s.right === 0 && s.bottom === 0 && s.left === 0
}

/**
 * Translate a set of computed CSS styles into the matching Elementor
 * control values for a given widget type. Only meaningful (non-default,
 * non-empty, non-zero) controls are emitted.
 */
export function mapCssToControls(
  styles: ComputedStyles,
  widgetType: ElementorWidgetType
): ElementorControls {
  const controls: ElementorControls = {}

  // ---- TYPOGRAPHY ----
  if (styles.fontSize) {
    const fs = parseFontSize(styles.fontSize)
    if (fs.size > 0) controls.typography_font_size = fs
  }

  if (styles.fontWeight && styles.fontWeight !== '400' && styles.fontWeight !== 'normal') {
    controls.typography_font_weight = styles.fontWeight
  }

  if (styles.fontFamily && !isSystemFont(styles.fontFamily)) {
    controls.typography_font_family = styles.fontFamily.split(',')[0].replace(/['"]/g, '').trim()
  }

  if (styles.lineHeight && styles.lineHeight !== 'normal') {
    const lh = parseFontSize(styles.lineHeight)
    if (lh.size > 0) controls.typography_line_height = lh
  }

  if (styles.letterSpacing && styles.letterSpacing !== 'normal') {
    const ls = parseFontSize(styles.letterSpacing)
    if (ls.size !== 0) controls.typography_letter_spacing = ls
  }

  if (styles.textTransform && styles.textTransform !== 'none') {
    controls.typography_text_transform = styles.textTransform
  }

  if (styles.textDecoration && styles.textDecoration !== 'none') {
    controls.typography_text_decoration = styles.textDecoration
  }

  // ---- COLOR ----
  const color = parseColor(styles.color)
  if (color) {
    if (widgetType === 'heading') controls.title_color = color
    else if (widgetType === 'text-editor') controls.text_color = color
    else if (widgetType === 'button') controls.button_text_color = color
    else controls.text_color = color
  }

  // ---- BACKGROUND ----
  if (!isTransparent(styles.backgroundColor)) {
    const bg = parseColor(styles.backgroundColor)
    if (bg) controls.background_color = bg
  }

  const bgUrl = extractUrl(styles.backgroundImage)
  if (bgUrl) {
    controls.background_image = { url: bgUrl }
    if (styles.backgroundSize) controls.background_size = styles.backgroundSize
    if (styles.backgroundPosition) controls.background_position = styles.backgroundPosition
  }

  // ---- SPACING ----
  const padding = parseSpacing(
    styles.paddingTop,
    styles.paddingRight,
    styles.paddingBottom,
    styles.paddingLeft
  )
  if (!spacingIsEmpty(padding)) controls._padding = padding

  const margin = parseSpacing(
    styles.marginTop,
    styles.marginRight,
    styles.marginBottom,
    styles.marginLeft
  )
  if (!spacingIsEmpty(margin)) controls._margin = margin

  // ---- BORDER ----
  const borderWidth = parsePixelValue(styles.borderWidth)
  if (borderWidth > 0) {
    controls.border_width = { size: borderWidth, unit: 'px' }
  }
  if (styles.borderStyle && styles.borderStyle !== 'none') {
    controls.border_style = styles.borderStyle
  }
  const borderColor = parseColor(styles.borderColor)
  if (borderColor) controls.border_color = borderColor

  const borderRadius = parseSpacing(
    styles.borderRadius,
    styles.borderRadius,
    styles.borderRadius,
    styles.borderRadius
  )
  if (!spacingIsEmpty(borderRadius)) controls.border_radius = borderRadius

  // ---- FLEX LAYOUT (containers) ----
  if ((styles.display || '').includes('flex')) {
    controls.layout = 'flexbox'
    if (styles.flexDirection) controls.flex_direction = styles.flexDirection
    if (styles.justifyContent && styles.justifyContent !== 'normal') {
      controls.flex_justify_content = styles.justifyContent
    }
    if (styles.alignItems && styles.alignItems !== 'normal') {
      controls.flex_align_items = styles.alignItems
    }
    const gap = parsePixelValue(styles.gap)
    if (gap > 0) controls.flex_gap = { size: gap, unit: 'px' }
  }

  // ---- TEXT ALIGN ----
  if (styles.textAlign && styles.textAlign !== 'left' && styles.textAlign !== 'start') {
    if (['center', 'right', 'justify'].includes(styles.textAlign)) {
      controls.align = styles.textAlign as 'center' | 'right' | 'justify'
    }
  }

  return controls
}
