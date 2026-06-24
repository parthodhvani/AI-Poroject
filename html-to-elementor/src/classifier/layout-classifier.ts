import { ComputedStyles } from '../types/interfaces'

export interface LayoutInfo {
  isFlex: boolean
  isGrid: boolean
  direction: 'row' | 'column'
  justifyContent: string
  alignItems: string
}

/**
 * Inspect computed styles to determine the layout strategy of a container,
 * normalizing CSS display/flex values into Elementor-friendly hints.
 */
export function classifyLayout(styles: ComputedStyles): LayoutInfo {
  const display = (styles.display || '').toLowerCase()
  const isFlex = display.includes('flex')
  const isGrid = display.includes('grid')

  let direction: 'row' | 'column' = 'column'
  if (isFlex) {
    direction = (styles.flexDirection || 'row').startsWith('row') ? 'row' : 'column'
  }

  return {
    isFlex,
    isGrid,
    direction,
    justifyContent: styles.justifyContent || 'flex-start',
    alignItems: styles.alignItems || 'flex-start'
  }
}

export function isHorizontalLayout(styles: ComputedStyles): boolean {
  return classifyLayout(styles).direction === 'row'
}
