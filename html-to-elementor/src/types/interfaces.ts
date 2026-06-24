export interface ParsedElement {
  tag: string
  id: string
  classes: string[]
  attributes: Record<string, string>
  computedStyles: ComputedStyles
  textContent: string
  innerHTML: string
  children: ParsedElement[]
}

export interface ComputedStyles {
  fontSize: string
  fontWeight: string
  fontFamily: string
  fontStyle: string
  textDecoration: string
  textTransform: string
  lineHeight: string
  letterSpacing: string
  textAlign: string
  color: string
  paddingTop: string
  paddingRight: string
  paddingBottom: string
  paddingLeft: string
  marginTop: string
  marginRight: string
  marginBottom: string
  marginLeft: string
  backgroundColor: string
  backgroundImage: string
  backgroundSize: string
  backgroundPosition: string
  borderWidth: string
  borderStyle: string
  borderColor: string
  borderRadius: string
  display: string
  flexDirection: string
  justifyContent: string
  alignItems: string
  gap: string
  width: string
  height: string
  maxWidth: string
  minHeight: string
  position: string
}

export interface SpacingControl {
  top: number
  right: number
  bottom: number
  left: number
  unit: string
  isLinked: boolean
}

export interface ElementorControls {
  typography_font_size?: { size: number; unit: string }
  typography_font_weight?: string
  typography_font_family?: string
  typography_line_height?: { size: number; unit: string }
  typography_letter_spacing?: { size: number; unit: string }
  typography_text_transform?: string
  typography_text_decoration?: string
  title_color?: string
  text_color?: string
  button_text_color?: string
  background_color?: string
  border_color?: string
  _padding?: SpacingControl
  _margin?: SpacingControl
  border_width?: { size: number; unit: string }
  border_radius?: SpacingControl
  border_style?: string
  background_image?: { url: string }
  background_size?: string
  background_position?: string
  flex_direction?: string
  flex_justify_content?: string
  flex_align_items?: string
  flex_gap?: { size: number; unit: string }
  align?: 'left' | 'center' | 'right' | 'justify'
  _element_width?: string
  width?: { size: number; unit: string }
  layout?: string
}

export type ElementorWidgetType =
  | 'heading'
  | 'text-editor'
  | 'image'
  | 'button'
  | 'video'
  | 'divider'
  | 'spacer'
  | 'icon-list'
  | 'container'
  | 'html'

export interface WidgetMetadata {
  headingLevel?: number
  href?: string
  src?: string
  alt?: string
  videoType?: 'youtube' | 'vimeo' | 'hosted'
  rawHtml?: string
  text?: string
}

export interface ClassifiedElement {
  widgetType: ElementorWidgetType
  parsedElement: ParsedElement
  controls: ElementorControls
  children: ClassifiedElement[]
  metadata: WidgetMetadata
}

export interface ElementorWidget {
  id: string
  elType: 'widget'
  widgetType: ElementorWidgetType
  settings: Record<string, any>
  elements: []
}

export interface ElementorContainer {
  id: string
  elType: 'container'
  settings: Record<string, any>
  elements: (ElementorWidget | ElementorContainer)[]
}

export interface ElementorTemplate {
  content: (ElementorWidget | ElementorContainer)[]
  page_settings: {
    fonts: string[]
    background_color?: string
  }
  version: '0.4'
  title: string
  type: 'page'
}

export interface ConversionResult {
  success: boolean
  template?: ElementorTemplate
  meta?: {
    element_count: number
    font_count: number
    conversion_time_ms: number
  }
  error?: string
}
