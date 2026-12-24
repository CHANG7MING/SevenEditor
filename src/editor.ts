import { Editor } from '@tiptap/core'
import type { Extensions } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import { TextStyle } from '@tiptap/extension-text-style'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import TextAlign from '@tiptap/extension-text-align'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import Image from '@tiptap/extension-image'
import { Markdown } from 'tiptap-markdown'
import { HeadingFoldExtension } from './extensions/HeadingFoldExtension'
import { SlashMenu } from './slash-menu'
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
    placeholder = DEFAULT_PLACEHOLDER,
    slashMenu = true,
    headingFold = true,
    markdown = true,
    extensions: extraExtensions = [],
  } = options

  const extensions: Extensions = [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4, 5, 6] },
      link: { openOnClick: false, autolink: true, linkOnPaste: true },
    }),
    Highlight.configure({ multicolor: true }),
    TextStyle,
    Placeholder.configure({
      showOnlyCurrent: true,
      includeChildren: false,
      placeholder: ({ node }) => (node.type.isTextblock ? placeholder : ''),
    }),
    CharacterCount,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
    Image,
  ]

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

  if (slashMenu !== false) {
    extensions.push(SlashMenu.configure(typeof slashMenu === 'object' ? slashMenu : {}))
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
    placeholder,
    slashMenu,
    headingFold,
    markdown,
    extensions: extraExtensions,
    ...editorOptions
  } = options

  element.classList.add('seven-editor')

  return new Editor({
    ...editorOptions,
    element,
    extensions: createSevenEditorExtensions({
      placeholder,
      slashMenu,
      headingFold,
      markdown,
      extensions: extraExtensions,
    }),
  })
}
