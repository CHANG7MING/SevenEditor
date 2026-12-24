import type { EditorOptions, Extensions } from '@tiptap/core'
import type { SlashMenuOptions } from './slash-menu/types'
import type { FloatingToolbarOptions } from './floating-toolbar'
import type { BlockControlsOptions } from './block-controls'
import type { ImageUploader } from './utils/imageUpload'
import type { SevenEditorLocale } from './i18n'

export interface SevenEditorExtensionOptions {
  /** UI language of the built-in menus, toolbar and dialogs. Defaults to en. */
  locale?: SevenEditorLocale
  /** Placeholder shown in empty text blocks. */
  placeholder?: string
  /** Slash menu options, or false to disable the built-in menu. */
  slashMenu?: SlashMenuOptions | false
  /** Collapsible headings. Defaults to true. */
  headingFold?: boolean
  /** Hover "+" and drag-handle block controls. Defaults to true. */
  blockControls?: boolean | BlockControlsOptions
  /** Floating formatting toolbar for text selections. Defaults to true. */
  floatingToolbar?: boolean | FloatingToolbarOptions
  /** Inline and block math (KaTeX). Defaults to true. */
  math?: boolean
  /** Upload images pasted or dropped into the editor. Defaults to a data URL. */
  imageUpload?: ImageUploader
  /** Markdown parsing/serialization via tiptap-markdown. Defaults to true. */
  markdown?: boolean
  /** Extra Tiptap extensions appended to the default set. */
  extensions?: Extensions
}

export interface CreateSevenEditorOptions
  extends Omit<Partial<EditorOptions>, 'element' | 'extensions'>,
    SevenEditorExtensionOptions {
  /** Element that hosts the editor. */
  element: HTMLElement
}
