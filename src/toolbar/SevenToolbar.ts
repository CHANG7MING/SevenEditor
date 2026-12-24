import type { Editor } from '@tiptap/core'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Braces,
  ChevronDown,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Columns3,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link,
  List,
  ListOrdered,
  ListTodo,
  Merge,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Rows3,
  Sigma,
  SplitSquareHorizontal,
  Strikethrough,
  Table,
  Trash2,
  Type,
  Underline,
  Undo2,
  Upload,
  createElement,
  type IconNode,
} from 'lucide'
import {
  SEVEN_EDITOR_FONTS,
  SEVEN_EDITOR_FONT_SIZES,
  SEVEN_EDITOR_HIGHLIGHT_COLORS,
  SEVEN_EDITOR_TEXT_COLORS,
  type SevenColorOption,
  type SevenFontOption,
} from '../fonts'
import { MenuPopup } from '../menu/MenuPopup'
import type { SlashMenuItem } from '../slash-menu/types'
import {
  editSelectedLink,
  insertImageFile,
  insertImageFromDialog,
} from '../utils/editorActions'
import { getSevenEditorLocale } from '../extensions/SevenLocale'
import { resolveSevenLocale, t, type SevenEditorLocale } from '../i18n'

type ToolbarContent = string | ((editor: Editor) => string)

export interface SevenToolbarButtonItem {
  type?: 'button'
  id?: string
  title: string
  icon?: ToolbarContent
  label?: ToolbarContent
  command: (editor: Editor) => void
  isActive?: (editor: Editor) => boolean
  isDisabled?: (editor: Editor) => boolean
}

export interface SevenToolbarMenuOption {
  id: string
  title: string
  description?: string
  icon?: ToolbarContent
  command: (editor: Editor) => void
  isActive?: (editor: Editor) => boolean
}

export interface SevenToolbarMenuItem {
  type: 'menu'
  id?: string
  title: string
  icon?: ToolbarContent
  label?: ToolbarContent
  items:
    | SevenToolbarMenuOption[]
    | ((editor: Editor) => SevenToolbarMenuOption[])
  isActive?: (editor: Editor) => boolean
  isDisabled?: (editor: Editor) => boolean
}

export interface SevenToolbarDivider {
  type: 'divider'
}

export type SevenToolbarItem =
  | SevenToolbarButtonItem
  | SevenToolbarMenuItem
  | SevenToolbarDivider

export interface SevenToolbarOptions {
  /** UI language of the default toolbar. Defaults to the editor locale. */
  locale?: SevenEditorLocale
  /** Replace the default toolbar entries. */
  items?: SevenToolbarItem[]
  fonts?: SevenFontOption[]
  fontSizes?: string[]
  textColors?: SevenColorOption[]
  highlightColors?: SevenColorOption[]
  /** Custom image picker; defaults to an in-page URL dialog. */
  imageUrlPicker?: () => Promise<string | null> | string | null
}

export interface SevenToolbarHandle {
  element: HTMLDivElement
  /** Re-read the editor state, e.g. after editor.setEditable(). */
  update: () => void
  destroy: () => void
}

const iconHtml = (node: IconNode, size = 16) =>
  createElement(node, { width: size, height: size }).outerHTML

const resolveContent = (
  value: ToolbarContent | undefined,
  editor: Editor,
) => (typeof value === 'function' ? value(editor) : value ?? '')

const localizeToolbarItem = (
  item: SevenToolbarItem,
  locale: SevenEditorLocale,
): SevenToolbarItem => {
  if (item.type === 'divider') return item
  const label =
    typeof item.label === 'string' ? t(locale, item.label) : item.label
  if (item.type === 'menu') {
    return {
      ...item,
      title: t(locale, item.title),
      label,
      items:
        typeof item.items === 'function'
          ? item.items
          : item.items.map((option) => ({
              ...option,
              title: t(locale, option.title),
              description: option.description
                ? t(locale, option.description)
                : option.description,
            })),
    }
  }
  return { ...item, title: t(locale, item.title), label }
}

const normalizeFamily = (value: string) =>
  value.replace(/\s+/g, ' ').replace(/["']/g, '').trim().toLowerCase()

const safeColor = (value: string | undefined) =>
  value && /^#[0-9a-f]{3,8}$/i.test(value) ? value : ''

/**
 * Build the full default toolbar description. Export it so applications can
 * keep most defaults and add/reorder/remove individual items.
 */
export function createDefaultSevenToolbarItems(
  options: SevenToolbarOptions = {},
): SevenToolbarItem[] {
  const locale = resolveSevenLocale(options.locale)
  const fonts = options.fonts ?? SEVEN_EDITOR_FONTS
  const fontSizes = options.fontSizes ?? SEVEN_EDITOR_FONT_SIZES
  const textColors = options.textColors ?? SEVEN_EDITOR_TEXT_COLORS
  const highlightColors = options.highlightColors ?? SEVEN_EDITOR_HIGHLIGHT_COLORS

  const icons = {
    undo: iconHtml(Undo2),
    redo: iconHtml(Redo2),
    bold: iconHtml(Bold),
    italic: iconHtml(Italic),
    underline: iconHtml(Underline),
    strike: iconHtml(Strikethrough),
    code: iconHtml(Code),
    link: iconHtml(Link),
    image: iconHtml(ImageIcon),
    upload: iconHtml(Upload),
    bulletList: iconHtml(List),
    orderedList: iconHtml(ListOrdered),
    taskList: iconHtml(ListTodo),
    quote: iconHtml(Quote),
    codeBlock: iconHtml(Braces),
    table: iconHtml(Table),
    rows: iconHtml(Rows3),
    cols: iconHtml(Columns3),
    merge: iconHtml(Merge),
    split: iconHtml(SplitSquareHorizontal),
    trash: iconHtml(Trash2),
    math: iconHtml(Sigma),
    divider: iconHtml(Minus),
    clear: iconHtml(RemoveFormatting),
    highlighter: iconHtml(Highlighter),
    pilcrow: iconHtml(Pilcrow),
    type: iconHtml(Type),
    alignLeft: iconHtml(AlignLeft),
    alignCenter: iconHtml(AlignCenter),
    alignRight: iconHtml(AlignRight),
    alignJustify: iconHtml(AlignJustify),
    heading: [
      iconHtml(Heading1),
      iconHtml(Heading2),
      iconHtml(Heading3),
      iconHtml(Heading4),
      iconHtml(Heading5),
      iconHtml(Heading6),
    ],
  }

  const swatchIcon = (value: string) =>
    safeColor(value)
      ? `<span class="seven-toolbar__swatch" style="background-color:${value}"></span>`
      : '<span class="seven-toolbar__swatch seven-toolbar__swatch--none"></span>'

  const blockTypeState = (editor: Editor) => {
    for (let level = 1; level <= 6; level += 1) {
      if (editor.isActive('heading', { level })) {
        return { label: `Heading ${level}`, icon: icons.heading[level - 1] }
      }
    }
    if (editor.isActive('codeBlock')) return { label: 'Code block', icon: icons.codeBlock }
    if (editor.isActive('blockquote')) return { label: 'Quote', icon: icons.quote }
    return { label: 'Text', icon: icons.pilcrow }
  }

  const activeFontLabel = (editor: Editor) => {
    const current = editor.getAttributes('textStyle').fontFamily as string | undefined
    if (!current) return 'Font'
    const matched = fonts.find(
      (font) => normalizeFamily(font.family) === normalizeFamily(current),
    )
    return matched?.label ?? 'Font'
  }

  const activeFontSize = (editor: Editor) => {
    const current = editor.getAttributes('textStyle').fontSize as string | undefined
    return current ? current.replace(/px$/, '') : '16'
  }

  const activeColor = (editor: Editor) =>
    safeColor(editor.getAttributes('textStyle').color as string | undefined)

  const activeAlignIcon = (editor: Editor) => {
    if (editor.isActive({ textAlign: 'center' })) return icons.alignCenter
    if (editor.isActive({ textAlign: 'right' })) return icons.alignRight
    if (editor.isActive({ textAlign: 'justify' })) return icons.alignJustify
    return icons.alignLeft
  }

  const textColorItems: SevenToolbarMenuOption[] = textColors.map((color) => ({
    id: `text-color-${color.value || 'default'}`,
    title: color.name,
    description: color.value || 'Remove text color',
    icon: swatchIcon(color.value),
    command: (editor) =>
      color.value
        ? editor.chain().focus().setColor(color.value).run()
        : editor.chain().focus().unsetColor().run(),
    isActive: (editor) =>
      (editor.getAttributes('textStyle').color ?? '') === color.value,
  }))

  const highlightColorItems: SevenToolbarMenuOption[] = highlightColors.map((color) => ({
    id: `highlight-color-${color.value || 'none'}`,
    title: color.name,
    description: color.value || 'Remove highlight',
    icon: swatchIcon(color.value),
    command: (editor) =>
      color.value
        ? editor.chain().focus().setHighlight({ color: color.value }).run()
        : editor.chain().focus().unsetHighlight().run(),
    isActive: (editor) =>
      color.value
        ? editor.isActive('highlight', { color: color.value })
        : !editor.isActive('highlight'),
  }))

  const items: SevenToolbarItem[] = [
    {
      title: 'Undo',
      icon: icons.undo,
      command: (editor) => editor.chain().focus().undo().run(),
      isDisabled: (editor) => !editor.can().undo(),
    },
    {
      title: 'Redo',
      icon: icons.redo,
      command: (editor) => editor.chain().focus().redo().run(),
      isDisabled: (editor) => !editor.can().redo(),
    },
    { type: 'divider' },
    {
      type: 'menu',
      id: 'blockType',
      title: 'Block type',
      icon: (editor) => blockTypeState(editor).icon,
      label: (editor) => blockTypeState(editor).label,
      items: [
        {
          id: 'paragraph',
          title: 'Text',
          icon: icons.pilcrow,
          command: (editor) => editor.chain().focus().setParagraph().run(),
          isActive: (editor) => editor.isActive('paragraph'),
        },
        ...[1, 2, 3, 4, 5, 6].map<SevenToolbarMenuOption>((level) => ({
          id: `heading-${level}`,
          title: `Heading ${level}`,
          icon: icons.heading[level - 1],
          command: (editor) =>
            editor.chain().focus().setHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 }).run(),
          isActive: (editor) => editor.isActive('heading', { level }),
        })),
        {
          id: 'blockquote',
          title: 'Quote',
          icon: icons.quote,
          command: (editor) => editor.chain().focus().toggleBlockquote().run(),
          isActive: (editor) => editor.isActive('blockquote'),
        },
        {
          id: 'codeBlock',
          title: 'Code block',
          icon: icons.codeBlock,
          command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
          isActive: (editor) => editor.isActive('codeBlock'),
        },
      ],
    },
    {
      type: 'menu',
      id: 'fontFamily',
      title: 'Font family',
      icon: icons.type,
      label: (editor) => activeFontLabel(editor),
      items: [
        {
          id: 'font-default',
          title: 'Default',
          description: 'Inherit the surrounding font',
          command: (editor) => editor.chain().focus().unsetFontFamily().run(),
          isActive: (editor) => !editor.getAttributes('textStyle').fontFamily,
        },
        ...fonts.map<SevenToolbarMenuOption>((font) => ({
          id: `font-${font.id}`,
          title: font.label,
          description: font.license,
          command: (editor) =>
            editor.chain().focus().setFontFamily(font.family).run(),
          isActive: (editor) => {
            const current = editor.getAttributes('textStyle').fontFamily as string | undefined
            return Boolean(current && normalizeFamily(current) === normalizeFamily(font.family))
          },
        })),
      ],
    },
    {
      type: 'menu',
      id: 'fontSize',
      title: 'Font size',
      label: (editor) => activeFontSize(editor),
      items: [
        {
          id: 'font-size-default',
          title: 'Default',
          description: 'Reset font size',
          command: (editor) => editor.chain().focus().unsetFontSize().run(),
          isActive: (editor) => !editor.getAttributes('textStyle').fontSize,
        },
        ...fontSizes.map<SevenToolbarMenuOption>((size) => ({
          id: `font-size-${size}`,
          title: size,
          description: 'Font size',
          command: (editor) => editor.chain().focus().setFontSize(size).run(),
          isActive: (editor) =>
            editor.getAttributes('textStyle').fontSize === size,
        })),
      ],
    },
    {
      type: 'menu',
      id: 'textColor',
      title: 'Text color',
      icon: (editor) =>
        `<span class="seven-toolbar__color-letter" style="color:${activeColor(editor) || 'inherit'}">A</span>`,
      items: textColorItems,
      isActive: (editor) => Boolean(editor.getAttributes('textStyle').color),
    },
    {
      type: 'menu',
      id: 'highlight',
      title: 'Highlight color',
      icon: icons.highlighter,
      items: highlightColorItems,
      isActive: (editor) => editor.isActive('highlight'),
    },
    {
      type: 'menu',
      id: 'align',
      title: 'Alignment',
      icon: (editor) => activeAlignIcon(editor),
      items: [
        {
          id: 'align-left',
          title: 'Align left',
          icon: icons.alignLeft,
          command: (editor) => editor.chain().focus().setTextAlign('left').run(),
          isActive: (editor) => editor.isActive({ textAlign: 'left' }),
        },
        {
          id: 'align-center',
          title: 'Align center',
          icon: icons.alignCenter,
          command: (editor) => editor.chain().focus().setTextAlign('center').run(),
          isActive: (editor) => editor.isActive({ textAlign: 'center' }),
        },
        {
          id: 'align-right',
          title: 'Align right',
          icon: icons.alignRight,
          command: (editor) => editor.chain().focus().setTextAlign('right').run(),
          isActive: (editor) => editor.isActive({ textAlign: 'right' }),
        },
        {
          id: 'align-justify',
          title: 'Justify',
          icon: icons.alignJustify,
          command: (editor) => editor.chain().focus().setTextAlign('justify').run(),
          isActive: (editor) => editor.isActive({ textAlign: 'justify' }),
        },
      ],
    },
    { type: 'divider' },
    {
      title: 'Bold',
      icon: icons.bold,
      command: (editor) => editor.chain().focus().toggleBold().run(),
      isActive: (editor) => editor.isActive('bold'),
    },
    {
      title: 'Italic',
      icon: icons.italic,
      command: (editor) => editor.chain().focus().toggleItalic().run(),
      isActive: (editor) => editor.isActive('italic'),
    },
    {
      title: 'Underline',
      icon: icons.underline,
      command: (editor) => editor.chain().focus().toggleUnderline().run(),
      isActive: (editor) => editor.isActive('underline'),
    },
    {
      title: 'Strikethrough',
      icon: icons.strike,
      command: (editor) => editor.chain().focus().toggleStrike().run(),
      isActive: (editor) => editor.isActive('strike'),
    },
    {
      title: 'Inline code',
      icon: icons.code,
      command: (editor) => editor.chain().focus().toggleCode().run(),
      isActive: (editor) => editor.isActive('code'),
    },
    { type: 'divider' },
    {
      title: 'Link',
      icon: icons.link,
      command: (editor) => void editSelectedLink(editor),
      isActive: (editor) => editor.isActive('link'),
    },
    {
      type: 'menu',
      id: 'image',
      title: 'Image',
      icon: icons.image,
      items: [
        {
          id: 'image-upload',
          title: 'Upload image',
          description: 'Pick an image from your device',
          icon: icons.upload,
          command: (editor) => void insertImageFile(editor),
        },
        {
          id: 'image-url',
          title: 'Image from URL',
          description: 'Insert an image by URL',
          icon: icons.link,
          command: (editor) =>
            void insertImageFromDialog(editor, options.imageUrlPicker),
        },
      ],
    },
    {
      title: 'Bullet list',
      icon: icons.bulletList,
      command: (editor) => editor.chain().focus().toggleBulletList().run(),
      isActive: (editor) => editor.isActive('bulletList'),
    },
    {
      title: 'Numbered list',
      icon: icons.orderedList,
      command: (editor) => editor.chain().focus().toggleOrderedList().run(),
      isActive: (editor) => editor.isActive('orderedList'),
    },
    {
      title: 'Task list',
      icon: icons.taskList,
      command: (editor) => editor.chain().focus().toggleTaskList().run(),
      isActive: (editor) => editor.isActive('taskList'),
    },
    {
      title: 'Quote',
      icon: icons.quote,
      command: (editor) => editor.chain().focus().toggleBlockquote().run(),
      isActive: (editor) => editor.isActive('blockquote'),
    },
    {
      title: 'Code block',
      icon: icons.codeBlock,
      command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
      isActive: (editor) => editor.isActive('codeBlock'),
    },
    {
      type: 'menu',
      id: 'table',
      title: 'Table',
      icon: icons.table,
      isActive: (editor) => editor.isActive('table'),
      items: [
        {
          id: 'table-insert',
          title: 'Insert table',
          description: '3 x 3 with a header row',
          icon: icons.table,
          command: (editor) =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run(),
        },
        {
          id: 'table-add-row-before',
          title: 'Add row above',
          icon: icons.rows,
          command: (editor) => editor.chain().focus().addRowBefore().run(),
        },
        {
          id: 'table-add-row-after',
          title: 'Add row below',
          icon: icons.rows,
          command: (editor) => editor.chain().focus().addRowAfter().run(),
        },
        {
          id: 'table-delete-row',
          title: 'Delete row',
          icon: icons.trash,
          command: (editor) => editor.chain().focus().deleteRow().run(),
        },
        {
          id: 'table-add-col-before',
          title: 'Add column left',
          icon: icons.cols,
          command: (editor) => editor.chain().focus().addColumnBefore().run(),
        },
        {
          id: 'table-add-col-after',
          title: 'Add column right',
          icon: icons.cols,
          command: (editor) => editor.chain().focus().addColumnAfter().run(),
        },
        {
          id: 'table-delete-col',
          title: 'Delete column',
          icon: icons.trash,
          command: (editor) => editor.chain().focus().deleteColumn().run(),
        },
        {
          id: 'table-toggle-header',
          title: 'Toggle header row',
          icon: icons.table,
          command: (editor) => editor.chain().focus().toggleHeaderRow().run(),
        },
        {
          id: 'table-merge',
          title: 'Merge cells',
          icon: icons.merge,
          command: (editor) => editor.chain().focus().mergeCells().run(),
        },
        {
          id: 'table-split',
          title: 'Split cell',
          icon: icons.split,
          command: (editor) => editor.chain().focus().splitCell().run(),
        },
        {
          id: 'table-delete',
          title: 'Delete table',
          icon: icons.trash,
          command: (editor) => editor.chain().focus().deleteTable().run(),
        },
      ],
    },
    {
      title: 'Math formula',
      icon: icons.math,
      isDisabled: (editor) => !editor.schema.nodes.mathInline,
      command: (editor) => {
        if (!editor.schema.nodes.mathInline) return
        editor
          .chain()
          .focus()
          .insertContent({ type: 'mathInline', attrs: { text: 'E = mc^2' } })
          .run()
      },
    },
    {
      title: 'Divider',
      icon: icons.divider,
      command: (editor) => editor.chain().focus().setHorizontalRule().run(),
    },
    { type: 'divider' },
    {
      title: 'Clear formatting',
      icon: icons.clear,
      command: (editor) =>
        editor.chain().focus().unsetAllMarks().clearNodes().run(),
    },
  ]

  return items.map((item) => localizeToolbarItem(item, locale))
}

export function createSevenToolbar(
  editor: Editor,
  container: HTMLElement,
  options: SevenToolbarOptions = {},
): SevenToolbarHandle {
  const locale = options.locale ?? getSevenEditorLocale(editor)
  const items = options.items ?? createDefaultSevenToolbarItems({ ...options, locale })
  const root = document.createElement('div')
  root.className = 'seven-toolbar'
  root.setAttribute('role', 'toolbar')
  root.setAttribute('aria-label', t(locale, 'Formatting'))

  root.addEventListener('mousedown', (event) => {
    const target = event.target as HTMLElement | null
    if (target && target.closest('input, textarea, select')) return
    event.preventDefault()
  })

  const menu = new MenuPopup(editor, { ariaLabel: t(locale, 'Toolbar options') })
  const updaters: Array<() => void> = []
  const chevron = iconHtml(ChevronDown, 12)

  for (const item of items) {
    if (item.type === 'divider') {
      const divider = document.createElement('span')
      divider.className = 'seven-toolbar__divider'
      divider.setAttribute('aria-hidden', 'true')
      root.appendChild(divider)
      continue
    }

    const isMenu = item.type === 'menu'
    const button = document.createElement('button')
    button.type = 'button'
    button.className = `seven-toolbar__button${isMenu ? ' seven-toolbar__button--menu' : ''}`
    button.title = t(locale, item.title)
    button.setAttribute('aria-label', button.title)
    if (isMenu) {
      button.setAttribute('aria-haspopup', 'listbox')
    }

    const render = () => {
      const icon = resolveContent(item.icon, editor)
      const label = t(locale, resolveContent(item.label, editor))
      button.replaceChildren()
      if (icon) {
        const iconElement = document.createElement('span')
        iconElement.className = 'seven-toolbar__icon'
        iconElement.innerHTML = icon
        button.appendChild(iconElement)
      }
      if (label) {
        const labelElement = document.createElement('span')
        labelElement.className = 'seven-toolbar__label'
        labelElement.textContent = label
        button.appendChild(labelElement)
      }
      if (isMenu) {
        const chevronElement = document.createElement('span')
        chevronElement.className = 'seven-toolbar__chevron'
        chevronElement.innerHTML = chevron
        button.appendChild(chevronElement)
      }

      const active = Boolean(item.isActive?.(editor))
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-pressed', String(active))
      button.disabled = !editor.isEditable || Boolean(item.isDisabled?.(editor))
    }

    if (isMenu) {
      button.addEventListener('click', (event) => {
        event.preventDefault()
        const menuItems =
          typeof item.items === 'function' ? item.items(editor) : item.items
        const popupItems: SlashMenuItem[] = menuItems.map((option) => ({
          id: option.id,
          title: t(locale, option.title),
          description: t(locale, option.description ?? ''),
          icon: resolveContent(option.icon, editor),
          command: () => option.command(editor),
        }))
        menu.open({
          items: popupItems,
          range: { from: 0, to: 0 },
          anchor: () => button.getBoundingClientRect(),
        })
      })
    } else {
      button.addEventListener('click', (event) => {
        event.preventDefault()
        item.command(editor)
      })
    }

    root.appendChild(button)
    updaters.push(render)
  }

  const update = () => {
    for (const render of updaters) render()
  }

  editor.on('transaction', update)
  editor.on('focus', update)
  editor.on('blur', update)
  container.appendChild(root)
  update()

  const destroy = () => {
    editor.off('transaction', update)
    editor.off('focus', update)
    editor.off('blur', update)
    editor.off('destroy', destroy)
    menu.destroy()
    root.remove()
  }
  editor.on('destroy', destroy)

  return { element: root, update, destroy }
}
