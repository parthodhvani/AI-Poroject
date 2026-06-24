import { v4 as uuidv4 } from 'uuid'
import {
  ClassifiedElement,
  ElementorContainer,
  ElementorControls,
  ElementorWidget
} from '../types/interfaces'

function generateId(): string {
  return uuidv4().replace(/-/g, '').substring(0, 7)
}

/** Merge defined Elementor controls into a settings object. */
function applyControls(settings: Record<string, any>, controls: ElementorControls): void {
  for (const [key, value] of Object.entries(controls)) {
    if (value === undefined || value === null) continue
    settings[key] = value
  }
}

export function generateHeading(classified: ClassifiedElement): ElementorWidget {
  const { metadata, controls } = classified
  const settings: Record<string, any> = {
    title: metadata.text || '',
    header_size: 'h' + (metadata.headingLevel || 2),
    typography_typography: 'custom',
    align: controls.align || 'left'
  }
  applyControls(settings, controls)
  return { id: generateId(), elType: 'widget', widgetType: 'heading', settings, elements: [] }
}

export function generateTextEditor(classified: ClassifiedElement): ElementorWidget {
  const { metadata, controls } = classified
  const editor = metadata.rawHtml && metadata.rawHtml.trim()
    ? metadata.rawHtml
    : `<p>${metadata.text || classified.parsedElement.textContent || ''}</p>`
  const settings: Record<string, any> = { editor }
  applyControls(settings, controls)
  return { id: generateId(), elType: 'widget', widgetType: 'text-editor', settings, elements: [] }
}

export function generateImage(classified: ClassifiedElement): ElementorWidget {
  const { metadata, controls } = classified
  const settings: Record<string, any> = {
    image: { url: metadata.src || '', alt: metadata.alt || '' },
    link_to: metadata.href ? 'custom' : 'none',
    link: { url: metadata.href || '', is_external: 'on' },
    image_size: 'full',
    width: controls.width || { size: 100, unit: '%' }
  }
  applyControls(settings, controls)
  return { id: generateId(), elType: 'widget', widgetType: 'image', settings, elements: [] }
}

export function generateButton(classified: ClassifiedElement): ElementorWidget {
  const { metadata, controls } = classified
  const settings: Record<string, any> = {
    text: metadata.text || '',
    link: { url: metadata.href || '#', is_external: '' },
    button_type: 'info',
    size: 'sm'
  }
  applyControls(settings, controls)
  return { id: generateId(), elType: 'widget', widgetType: 'button', settings, elements: [] }
}

export function generateVideo(classified: ClassifiedElement): ElementorWidget {
  const { metadata } = classified
  const settings: Record<string, any> = {
    video_type:
      metadata.videoType === 'youtube'
        ? 'youtube'
        : metadata.videoType === 'vimeo'
          ? 'vimeo'
          : 'hosted',
    youtube_url: metadata.videoType === 'youtube' ? metadata.src : '',
    vimeo_url: metadata.videoType === 'vimeo' ? metadata.src : '',
    hosted_url: metadata.videoType === 'hosted' ? { url: metadata.src } : {}
  }
  return { id: generateId(), elType: 'widget', widgetType: 'video', settings, elements: [] }
}

export function generateDivider(classified: ClassifiedElement): ElementorWidget {
  const { controls } = classified
  const settings: Record<string, any> = {
    style: 'solid',
    color: controls.border_color || '#ddd',
    weight: { size: 1, unit: 'px' }
  }
  return { id: generateId(), elType: 'widget', widgetType: 'divider', settings, elements: [] }
}

export function generateIconList(classified: ClassifiedElement): ElementorWidget {
  const items = classified.parsedElement.children
    .filter((c) => c.tag === 'li')
    .map((li) => ({ text: li.textContent, _id: generateId() }))
  const settings: Record<string, any> = { icon_list: items }
  applyControls(settings, classified.controls)
  return { id: generateId(), elType: 'widget', widgetType: 'icon-list', settings, elements: [] }
}

export function generateHtmlWidget(classified: ClassifiedElement): ElementorWidget {
  const settings: Record<string, any> = { html: classified.metadata.rawHtml || '' }
  return { id: generateId(), elType: 'widget', widgetType: 'html', settings, elements: [] }
}

export function generateContainer(
  classified: ClassifiedElement,
  children: (ElementorWidget | ElementorContainer)[]
): ElementorContainer {
  const { controls } = classified
  const settings: Record<string, any> = {
    content_width: 'full',
    layout: 'flexbox',
    flex_direction: controls.flex_direction || 'column',
    flex_justify_content: controls.flex_justify_content || 'flex-start',
    flex_align_items: controls.flex_align_items || 'flex-start'
  }
  if (controls.background_color) settings.background_background = 'classic'
  applyControls(settings, controls)
  if (controls._padding) settings.padding = controls._padding
  return { id: generateId(), elType: 'container', settings, elements: children }
}

/**
 * Dispatch to the correct widget generator based on the classified widget
 * type. Containers must be generated via generateContainer with children.
 */
export function generateWidget(classified: ClassifiedElement): ElementorWidget | ElementorContainer {
  switch (classified.widgetType) {
    case 'heading':
      return generateHeading(classified)
    case 'text-editor':
      return generateTextEditor(classified)
    case 'image':
      return generateImage(classified)
    case 'button':
      return generateButton(classified)
    case 'video':
      return generateVideo(classified)
    case 'divider':
      return generateDivider(classified)
    case 'icon-list':
      return generateIconList(classified)
    case 'container':
      return generateContainer(classified, [])
    case 'html':
    default:
      return generateHtmlWidget(classified)
  }
}
