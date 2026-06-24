import { SpacingControl } from '../types/interfaces'

const REM_BASE = 16

/**
 * Convert a CSS length string into a pixel number.
 * Handles px, rem, em and gracefully returns 0 for auto/empty values.
 */
export function parsePixelValue(value: string): number {
  if (!value) return 0
  const trimmed = value.trim()
  if (trimmed === 'auto' || trimmed === 'none' || trimmed === 'normal') return 0

  const match = trimmed.match(/^(-?\d*\.?\d+)\s*(px|rem|em|vw|vh|%)?$/)
  if (!match) {
    const num = parseFloat(trimmed)
    return isNaN(num) ? 0 : num
  }

  const num = parseFloat(match[1])
  const unit = match[2] || 'px'
  if (isNaN(num)) return 0

  if (unit === 'rem' || unit === 'em') return num * REM_BASE
  return num
}

function toHex(n: number): string {
  const clamped = Math.max(0, Math.min(255, Math.round(n)))
  return clamped.toString(16).padStart(2, '0')
}

/**
 * Normalize a CSS color value.
 * - rgb() -> #rrggbb
 * - rgba() with alpha < 1 -> compact rgba string
 * - transparent / zero-alpha -> "" (meaning: no color)
 */
export function parseColor(value: string): string {
  if (!value) return ''
  const v = value.trim().toLowerCase()
  if (v === 'transparent') return ''
  if (v.startsWith('#')) return v

  const rgbaMatch = v.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)/)
  if (rgbaMatch) {
    const r = parseFloat(rgbaMatch[1])
    const g = parseFloat(rgbaMatch[2])
    const b = parseFloat(rgbaMatch[3])
    const a = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1

    if (a === 0) return ''
    if (a < 1) return `rgba(${r},${g},${b},${a})`
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }

  return v
}

/**
 * Build a SpacingControl from the four sides. Links the control when
 * all four sides share the same value.
 */
export function parseSpacing(top: string, right: string, bottom: string, left: string): SpacingControl {
  const t = parsePixelValue(top)
  const r = parsePixelValue(right)
  const b = parsePixelValue(bottom)
  const l = parsePixelValue(left)
  return {
    top: t,
    right: r,
    bottom: b,
    left: l,
    unit: 'px',
    isLinked: t === r && r === b && b === l
  }
}

export function isTransparent(color: string): boolean {
  if (!color) return true
  const v = color.trim().toLowerCase()
  if (v === 'transparent') return true
  const rgbaMatch = v.match(/rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*([\d.]+)\s*)?\)/)
  if (rgbaMatch) {
    // Only an explicit 4th (alpha) component of 0 means transparent.
    return rgbaMatch[1] !== undefined && parseFloat(rgbaMatch[1]) === 0
  }
  return false
}

/**
 * Pull a plain URL out of a CSS background-image url(...) value.
 * Returns "" for none and gradients.
 */
export function extractUrl(backgroundImage: string): string {
  if (!backgroundImage) return ''
  const v = backgroundImage.trim()
  if (v === 'none') return ''
  if (v.includes('gradient')) return ''

  const match = v.match(/url\((['"]?)(.*?)\1\)/)
  return match ? match[2] : ''
}

export function isGradient(backgroundImage: string): boolean {
  if (!backgroundImage) return false
  return backgroundImage.includes('gradient')
}

/**
 * Split a font-size value into a numeric size and its unit.
 */
export function parseFontSize(value: string): { size: number; unit: string } {
  if (!value) return { size: 0, unit: 'px' }
  const match = value.trim().match(/^(-?\d*\.?\d+)\s*(px|em|rem|vw|vh|%)?$/)
  if (!match) return { size: parsePixelValue(value), unit: 'px' }
  return {
    size: parseFloat(match[1]),
    unit: match[2] || 'px'
  }
}
