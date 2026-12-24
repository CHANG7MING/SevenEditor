import type { EditorOptions, Extensions } from '@tiptap/core'
import type { SlashMenuOptions } from './slash-menu/types'

export interface SevenEditorExtensionOptions {
  /** Placeholder shown in empty text blocks. */
  placeholder?: string
  /** Slash menu options, or false to disable the built-in menu. */
  slashMenu?: SlashMenuOptions | false
  /** Collapsible headings. Defaults to true. */
  headingFold?: boolean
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
