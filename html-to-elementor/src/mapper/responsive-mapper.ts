import { ElementorControls } from '../types/interfaces'

export interface ResponsiveBreakpoints {
  desktop: number
  tablet: number
  mobile: number
}

export const DEFAULT_BREAKPOINTS: ResponsiveBreakpoints = {
  desktop: 1024,
  tablet: 768,
  mobile: 480
}

/**
 * Produce responsive variants of size-based controls. Elementor stores
 * per-device overrides via `_tablet` / `_mobile` suffixed keys; this
 * scales font-size and gap down for smaller breakpoints.
 */
export function mapResponsiveControls(controls: ElementorControls): Record<string, any> {
  const responsive: Record<string, any> = {}

  if (controls.typography_font_size && controls.typography_font_size.size > 0) {
    const base = controls.typography_font_size
    responsive.typography_font_size_tablet = {
      size: Math.round(base.size * 0.85 * 100) / 100,
      unit: base.unit
    }
    responsive.typography_font_size_mobile = {
      size: Math.round(base.size * 0.7 * 100) / 100,
      unit: base.unit
    }
  }

  if (controls.flex_gap && controls.flex_gap.size > 0) {
    const base = controls.flex_gap
    responsive.flex_gap_mobile = {
      size: Math.round(base.size * 0.6 * 100) / 100,
      unit: base.unit
    }
  }

  if (controls.flex_direction === 'row') {
    responsive.flex_direction_mobile = 'column'
  }

  return responsive
}
