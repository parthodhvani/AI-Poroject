import { mapCssToControls } from '../src/mapper/css-mapper'
import {
  parseColor,
  parsePixelValue,
  parseSpacing,
  extractUrl,
  isGradient,
  isTransparent,
  parseFontSize
} from '../src/parser/style-resolver'
import { ComputedStyles } from '../src/types/interfaces'

function blankStyles(overrides: Partial<ComputedStyles> = {}): ComputedStyles {
  const base: ComputedStyles = {
    fontSize: '', fontWeight: '400', fontFamily: 'Arial', fontStyle: 'normal',
    textDecoration: 'none', textTransform: 'none', lineHeight: 'normal',
    letterSpacing: 'normal', textAlign: 'left', color: '',
    paddingTop: '0px', paddingRight: '0px', paddingBottom: '0px', paddingLeft: '0px',
    marginTop: '0px', marginRight: '0px', marginBottom: '0px', marginLeft: '0px',
    backgroundColor: 'rgba(0, 0, 0, 0)', backgroundImage: 'none',
    backgroundSize: 'auto', backgroundPosition: '0% 0%',
    borderWidth: '0px', borderStyle: 'none', borderColor: 'rgb(0, 0, 0)',
    borderRadius: '0px', display: 'block', flexDirection: 'row',
    justifyContent: 'normal', alignItems: 'normal', gap: 'normal',
    width: 'auto', height: 'auto', maxWidth: 'none', minHeight: '0px',
    position: 'static'
  }
  return { ...base, ...overrides }
}

describe('style-resolver', () => {
  test('parsePixelValue', () => {
    expect(parsePixelValue('24px')).toBe(24)
    expect(parsePixelValue('1.5rem')).toBe(24)
    expect(parsePixelValue('auto')).toBe(0)
    expect(parsePixelValue('')).toBe(0)
  })

  test('parseColor', () => {
    expect(parseColor('rgb(255, 0, 0)')).toBe('#ff0000')
    expect(parseColor('rgba(255, 0, 0, 0.5)')).toBe('rgba(255,0,0,0.5)')
    expect(parseColor('#ff0000')).toBe('#ff0000')
    expect(parseColor('transparent')).toBe('')
    expect(parseColor('rgba(0,0,0,0)')).toBe('')
  })

  test('parseSpacing linked detection', () => {
    const linked = parseSpacing('10px', '10px', '10px', '10px')
    expect(linked.isLinked).toBe(true)
    const unlinked = parseSpacing('10px', '5px', '10px', '5px')
    expect(unlinked.isLinked).toBe(false)
    expect(unlinked.right).toBe(5)
  })

  test('isTransparent', () => {
    expect(isTransparent('transparent')).toBe(true)
    expect(isTransparent('rgba(0,0,0,0)')).toBe(true)
    expect(isTransparent('rgb(0,0,0)')).toBe(false)
  })

  test('extractUrl and isGradient', () => {
    expect(extractUrl("url('https://example.com/img.jpg')")).toBe('https://example.com/img.jpg')
    expect(extractUrl('none')).toBe('')
    expect(extractUrl('linear-gradient(#fff,#000)')).toBe('')
    expect(isGradient('linear-gradient(#fff,#000)')).toBe(true)
    expect(isGradient('url(x.png)')).toBe(false)
  })

  test('parseFontSize', () => {
    expect(parseFontSize('24px')).toEqual({ size: 24, unit: 'px' })
    expect(parseFontSize('1.5rem')).toEqual({ size: 1.5, unit: 'rem' })
  })
})

describe('css-mapper', () => {
  test('maps heading color to title_color', () => {
    const controls = mapCssToControls(blankStyles({ color: 'rgb(51, 51, 51)' }), 'heading')
    expect(controls.title_color).toBe('#333333')
  })

  test('maps text-editor color to text_color', () => {
    const controls = mapCssToControls(blankStyles({ color: 'rgb(102, 102, 102)' }), 'text-editor')
    expect(controls.text_color).toBe('#666666')
  })

  test('skips default font weight and transparent background', () => {
    const controls = mapCssToControls(blankStyles(), 'text-editor')
    expect(controls.typography_font_weight).toBeUndefined()
    expect(controls.background_color).toBeUndefined()
  })

  test('maps flex layout for containers', () => {
    const controls = mapCssToControls(
      blankStyles({ display: 'flex', flexDirection: 'row', gap: '32px', justifyContent: 'center' }),
      'container'
    )
    expect(controls.layout).toBe('flexbox')
    expect(controls.flex_direction).toBe('row')
    expect(controls.flex_gap).toEqual({ size: 32, unit: 'px' })
    expect(controls.flex_justify_content).toBe('center')
  })
})
