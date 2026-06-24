import { classifyElement } from '../src/classifier/element-classifier'
import { ComputedStyles, ParsedElement } from '../src/types/interfaces'

function defaultStyles(overrides: Partial<ComputedStyles> = {}): ComputedStyles {
  const base: ComputedStyles = {
    fontSize: '16px', fontWeight: '400', fontFamily: 'Arial', fontStyle: 'normal',
    textDecoration: 'none', textTransform: 'none', lineHeight: 'normal',
    letterSpacing: 'normal', textAlign: 'left', color: 'rgb(0,0,0)',
    paddingTop: '0px', paddingRight: '0px', paddingBottom: '0px', paddingLeft: '0px',
    marginTop: '0px', marginRight: '0px', marginBottom: '0px', marginLeft: '0px',
    backgroundColor: 'rgba(0, 0, 0, 0)', backgroundImage: 'none',
    backgroundSize: 'auto', backgroundPosition: '0% 0%',
    borderWidth: '0px', borderStyle: 'none', borderColor: 'rgb(0,0,0)',
    borderRadius: '0px', display: 'block', flexDirection: 'row',
    justifyContent: 'normal', alignItems: 'normal', gap: 'normal',
    width: 'auto', height: 'auto', maxWidth: 'none', minHeight: '0px',
    position: 'static'
  }
  return { ...base, ...overrides }
}

function el(partial: Partial<ParsedElement> & { tag: string }): ParsedElement {
  return {
    tag: partial.tag,
    id: partial.id || '',
    classes: partial.classes || [],
    attributes: partial.attributes || {},
    computedStyles: partial.computedStyles || defaultStyles(),
    textContent: partial.textContent || '',
    innerHTML: partial.innerHTML || '',
    children: partial.children || []
  }
}

describe('element-classifier', () => {
  test('classifies headings with level', () => {
    const c = classifyElement(el({ tag: 'h2', textContent: 'Title' }))
    expect(c.widgetType).toBe('heading')
    expect(c.metadata.headingLevel).toBe(2)
    expect(c.metadata.text).toBe('Title')
  })

  test('classifies images', () => {
    const c = classifyElement(el({ tag: 'img', attributes: { src: 'a.jpg', alt: 'A' } }))
    expect(c.widgetType).toBe('image')
    expect(c.metadata.src).toBe('a.jpg')
    expect(c.metadata.alt).toBe('A')
  })

  test('classifies styled anchor as button', () => {
    const c = classifyElement(el({
      tag: 'a',
      textContent: 'Go',
      attributes: { href: '/go' },
      computedStyles: defaultStyles({ backgroundColor: 'rgb(255,0,0)' })
    }))
    expect(c.widgetType).toBe('button')
    expect(c.metadata.href).toBe('/go')
  })

  test('classifies youtube iframe as video', () => {
    const c = classifyElement(el({
      tag: 'iframe',
      attributes: { src: 'https://www.youtube.com/embed/abc' }
    }))
    expect(c.widgetType).toBe('video')
    expect(c.metadata.videoType).toBe('youtube')
  })

  test('classifies hr as divider', () => {
    expect(classifyElement(el({ tag: 'hr' })).widgetType).toBe('divider')
  })

  test('classifies paragraph as text-editor', () => {
    const c = classifyElement(el({ tag: 'p', innerHTML: 'Hello', textContent: 'Hello' }))
    expect(c.widgetType).toBe('text-editor')
    expect(c.metadata.rawHtml).toBe('Hello')
  })

  test('classifies div with block children as container and recurses', () => {
    const c = classifyElement(el({
      tag: 'div',
      children: [
        el({ tag: 'h3', textContent: 'Heading' }),
        el({ tag: 'p', textContent: 'Body', innerHTML: 'Body' })
      ]
    }))
    expect(c.widgetType).toBe('container')
    expect(c.children.length).toBe(2)
    expect(c.children[0].widgetType).toBe('heading')
    expect(c.children[1].widgetType).toBe('text-editor')
  })

  test('classifies short list as icon-list', () => {
    const c = classifyElement(el({
      tag: 'ul',
      children: [
        el({ tag: 'li', textContent: 'One' }),
        el({ tag: 'li', textContent: 'Two' })
      ]
    }))
    expect(c.widgetType).toBe('icon-list')
  })
})
