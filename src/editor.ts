import { Editor } from '@tiptap/core'
import type { Extensions } from '@tiptap/core'
import type { SlashMenuOptions } from './slash-menu/types'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import { Color, FontFamily, FontSize, TextStyle } from '@tiptap/extension-text-style'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import TextAlign from '@tiptap/extension-text-align'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import { SevenImage } from './extensions/SevenImage'
import { Markdown } from 'tiptap-markdown'
import { HeadingFoldExtension } from './extensions/HeadingFoldExtension'
import { SevenCodeBlock, lowlight } from './extensions/SevenCodeBlock'
import { ContentMathBlock, ContentMathInline } from './extensions/MathExtension'
import { SlashMenu } from './slash-menu'
import { BlockControls } from './block-controls'
import { FloatingToolbar } from './floating-toolbar'
import { ImageUpload } from './extensions/ImageUpload'
import { SevenLocale } from './extensions/SevenLocale'
import { resolveSevenLocale, t } from './i18n'
import type { CreateSevenEditorOptions, SevenEditorExtensionOptions } from './types'

export const DEFAULT_PLACEHOLDER = 'Type "/" to insert blocks…'

/**
 * Build the default extension set. Framework adapters (React, Vue 2/3)
 * can reuse this and pass the result to their own Tiptap editor.
 */
export function createSevenEditorExtensions(
  options: SevenEditorExtensionOptions = {},
): Extensions {
  const {
    locale,
    placeholder,
    slashMenu = true,
    headingFold = true,
    blockControls = true,
    floatingToolbar = true,
    math = true,
    imageUpload,
    markdown = true,
    extensions: extraExtensions = [],
  } = options

  const resolvedLocale = resolveSevenLocale(locale)
  const resolvedPlaceholder = placeholder ?? t(resolvedLocale, DEFAULT_PLACEHOLDER)

  const extensions: Extensions = [
    SevenLocale.configure({ locale: resolvedLocale }),
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4, 5, 6] },
      codeBlock: false,
      link: { openOnClick: false, autolink: true, linkOnPaste: true },
    }),
    SevenCodeBlock.configure({ lowlight }),
    Highlight.configure({ multicolor: true }),
    TextStyle,
    Color,
    FontFamily,
    FontSize,
    Placeholder.configure({
      showOnlyCurrent: true,
      includeChildren: false,
      placeholder: ({ node }) => (node.type.isTextblock ? resolvedPlaceholder : ''),
    }),
    CharacterCount,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
    SevenImage.configure({ allowBase64: true }),
    ImageUpload.configure({ upload: imageUpload }),
  ]

  if (math) {
    extensions.push(ContentMathInline, ContentMathBlock)
  }

  if (markdown) {
    extensions.push(
      Markdown.configure({
        html: true,
        transformPastedText: true,
        transformCopiedText: true,
        breaks: false,
        linkify: false,
      }),
    )
  }

  if (headingFold) extensions.push(HeadingFoldExtension)

  const slashMenuOptions: SlashMenuOptions = {
    ...(typeof slashMenu === 'object' ? slashMenu : {}),
    ...(math ? {} : { includeMath: false }),
  }

  if (slashMenu !== false) {
    extensions.push(SlashMenu.configure(slashMenuOptions))
  }

  if (blockControls !== false) {
    const blockOptions =
      typeof blockControls === 'object' ? blockControls : {}
    extensions.push(
      BlockControls.configure({
        ...blockOptions,
        slashMenuOptions: blockOptions.slashMenuOptions ?? slashMenuOptions,
      }),
    )
  }

  if (floatingToolbar !== false) {
    extensions.push(
      FloatingToolbar.configure(typeof floatingToolbar === 'object' ? floatingToolbar : {}),
    )
  }

  if (extraExtensions.length > 0) extensions.push(...extraExtensions)

  return extensions
}

/**
 * Create a framework-agnostic Tiptap editor with SevenEditor's defaults.
 * Import "seven-editor/style.css" once in your app for the default theme.
 */
export function createSevenEditor(options: CreateSevenEditorOptions): Editor {
  const {
    element,
    locale,
    placeholder,
    slashMenu,
    headingFold,
    blockControls,
    floatingToolbar,
    math,
    imageUpload,
    markdown,
    extensions: extraExtensions,
    ...editorOptions
  } = options

  element.classList.add('seven-editor')

  return new Editor({
    ...editorOptions,
    element,
    extensions: createSevenEditorExtensions({
      locale,
      placeholder,
      slashMenu,
      headingFold,
      blockControls,
      floatingToolbar,
      markdown,
      extensions: extraExtensions,
    }),
  })
}
