import type { Editor } from '@tiptap/core'
import type { EditorView } from '@tiptap/pm/view'
import {
  Bold,
  Code,
  Highlighter,
  Italic,
  Link,
  RemoveFormatting,
  Strikethrough,
  Underline,
  createElement,
  type IconNode,
} from 'lucide'
import { editSelectedLink } from '../utils/editorActions'
import { SEVEN_EDITOR_HIGHLIGHT_COLORS, SEVEN_EDITOR_TEXT_COLORS } from '../fonts'
import { MenuPopup } from '../menu/MenuPopup'
import type { SlashMenuItem } from '../slash-menu/types'
import { getSevenEditorLocale } from '../extensions/SevenLocale'
import { t, type SevenEditorLocale } from '../i18n'

export interface FloatingToolbarMenuOption {
  id?: string
  title: string
  description?: string
  icon?: string
  command: (editor: Editor) => void
}

export interface FloatingToolbarItem {
  id?: string
  title: string
  icon: string
  isActive?: (editor: Editor) => boolean
  /** Runs the item. Omit when `menuItems` is provided. */
  command?: (editor: Editor) => void
  /** Opens a second-level menu instead of running a command. */
  menuItems?: FloatingToolbarMenuOption[]
  /** Keep a divider before this item when using explicit separators. */
  separatorBefore?: boolean
}

const icon = (node: IconNode) =>
  createElement(node, { width: 16, height: 16 }).outerHTML

const safeColor = (value: string | undefined) =>
  value && /^#[0-9a-f]{3,8}$/i.test(value) ? value : ''

const swatchIcon = (value: string) =>
  safeColor(value)
    ? `<span class="seven-toolbar__swatch" style="background-color:${value}"></span>`
    : '<span class="seven-toolbar__swatch seven-toolbar__swatch--none"></span>'

export function createDefaultFloatingToolbarItems(
  locale?: SevenEditorLocale,
): FloatingToolbarItem[] {
  const textColorItems: FloatingToolbarMenuOption[] = SEVEN_EDITOR_TEXT_COLORS.map((color) => ({
    id: `text-color-${color.value || 'default'}`,
    title: t(locale, color.name),
    description: color.value || t(locale, 'Remove text color'),
    icon: swatchIcon(color.value),
    command: (editor) =>
      color.value
        ? editor.chain().focus().setColor(color.value).run()
        : editor.chain().focus().unsetColor().run(),
  }))

  const highlightColorItems: FloatingToolbarMenuOption[] = SEVEN_EDITOR_HIGHLIGHT_COLORS.map(
    (color) => ({
      id: `highlight-color-${color.value || 'none'}`,
      title: t(locale, color.name),
      description: color.value || t(locale, 'Remove highlight'),
      icon: swatchIcon(color.value),
      command: (editor) =>
        color.value
          ? editor.chain().focus().setHighlight({ color: color.value }).run()
          : editor.chain().focus().unsetHighlight().run(),
    }),
  )

  const items: FloatingToolbarItem[] = [
  {
    id: 'bold',
    title: 'Bold',
    icon: icon(Bold),
    isActive: (editor) => editor.isActive('bold'),
    command: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    id: 'italic',
    title: 'Italic',
    icon: icon(Italic),
    isActive: (editor) => editor.isActive('italic'),
    command: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    id: 'underline',
    title: 'Underline',
    icon: icon(Underline),
    isActive: (editor) => editor.isActive('underline'),
    command: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    id: 'strike',
    title: 'Strikethrough',
    icon: icon(Strikethrough),
    isActive: (editor) => editor.isActive('strike'),
    command: (editor) => editor.chain().focus().toggleStrike().run(),
  },
  {
    id: 'code',
    title: 'Inline code',
    icon: icon(Code),
    isActive: (editor) => editor.isActive('code'),
    command: (editor) => editor.chain().focus().toggleCode().run(),
  },
  {
    id: 'textColor',
    title: 'Text color',
    icon: '<span class="seven-toolbar__color-letter">A</span>',
    isActive: (editor) => Boolean(editor.getAttributes('textStyle').color),
    menuItems: textColorItems,
    separatorBefore: true,
  },
  {
    id: 'highlight',
    title: 'Highlight color',
    icon: icon(Highlighter),
    isActive: (editor) => editor.isActive('highlight'),
    menuItems: highlightColorItems,
  },
  {
    id: 'link',
    title: 'Link',
    icon: icon(Link),
    isActive: (editor) => editor.isActive('link'),
    command: (editor) => {
      void editSelectedLink(editor)
    },
    separatorBefore: true,
  },
  {
    id: 'clear',
    title: 'Clear formatting',
    icon: icon(RemoveFormatting),
    command: (editor) => editor.chain().focus().unsetAllMarks().run(),
  },
]
  return items.map((item) => ({ ...item, title: t(locale, item.title) }))
}

/**
 * Floating toolbar shown above a non-empty text selection.
 */
export class FloatingToolbarView {
  private readonly editor: Editor
  private readonly view: EditorView
  private readonly element: HTMLDivElement
  private readonly items: FloatingToolbarItem[]
  private readonly locale: SevenEditorLocale
  private readonly menu: MenuPopup
  private readonly buttons = new Map<FloatingToolbarItem, HTMLButtonElement>()

  private readonly handleBlur = () => {
    this.hide()
  }

  private readonly handleWindowChange = () => {
    this.hide()
  }

  constructor(view: EditorView, editor: Editor, items?: FloatingToolbarItem[]) {
    this.view = view
    this.editor = editor
    const locale = getSevenEditorLocale(editor)
    this.locale = locale
    this.items = items ?? createDefaultFloatingToolbarItems(locale)
    this.menu = new MenuPopup(editor, { ariaLabel: t(locale, 'Toolbar options') })

    const element = document.createElement('div')
    element.className = 'seven-floating-toolbar'
    element.hidden = true
    element.setAttribute('role', 'toolbar')
    element.setAttribute('aria-label', t(locale, 'Text formatting'))
    this.element = element
    const usesExplicitSeparators = this.items.some(
      (item) => item.separatorBefore !== undefined,
    )

    this.items.forEach((definition, index) => {
      const showSeparator = usesExplicitSeparators
        ? Boolean(definition.separatorBefore)
        : index === 5 || index === 6
      if (showSeparator) {
        const separator = document.createElement('span')
        separator.className = 'seven-floating-toolbar__separator'
        separator.setAttribute('aria-hidden', 'true')
        element.appendChild(separator)
      }

      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'seven-floating-toolbar__button'
      button.title = t(locale, definition.title)
      button.setAttribute('aria-label', button.title)
      button.innerHTML = definition.icon
      if (definition.menuItems?.length) {
        button.setAttribute('aria-haspopup', 'listbox')
      }
      button.addEventListener('mousedown', (event) => {
        event.preventDefault()
        event.stopPropagation()
      })
      button.addEventListener('click', (event) => {
        event.preventDefault()
        if (definition.menuItems?.length) {
          this.openMenu(definition, button)
          return
        }
        definition.command?.(this.editor)
        this.sync()
      })
      this.buttons.set(definition, button)
      element.appendChild(button)
    })

    document.body.appendChild(element)
    editor.on('blur', this.handleBlur)
    window.addEventListener('scroll', this.handleWindowChange, true)
    window.addEventListener('resize', this.handleWindowChange)
  }

  sync() {
    const { selection } = this.view.state
    if (!this.editor.isEditable || selection.empty || !this.view.hasFocus()) {
      this.hide()
      return
    }

    const rect = this.getSelectionRect()
    if (!rect) {
      this.hide()
      return
    }

    this.updateActiveStates()
    this.element.hidden = false
    this.position(rect)
  }

  destroy() {
    this.hide()
    this.menu.destroy()
    this.editor.off('blur', this.handleBlur)
    window.removeEventListener('scroll', this.handleWindowChange, true)
    window.removeEventListener('resize', this.handleWindowChange)
    this.element.remove()
  }

  private hide() {
    this.element.hidden = true
    this.menu.close()
  }

  private openMenu(definition: FloatingToolbarItem, button: HTMLButtonElement) {
    const popupItems: SlashMenuItem[] = (definition.menuItems ?? []).map(
      (option, index) => ({
        id: option.id ?? `floating-${definition.id ?? definition.title}-${index}`,
        title: t(this.locale, option.title),
        description: option.description ? t(this.locale, option.description) : '',
        icon: option.icon ?? '',
        command: () => option.command(this.editor),
      }),
    )
    this.menu.open({
      items: popupItems,
      range: { from: 0, to: 0 },
      anchor: () => button.getBoundingClientRect(),
    })
  }

  private updateActiveStates() {
    for (const definition of this.items) {
      if (!definition.isActive) continue
      const button = this.buttons.get(definition)
      if (!button) continue
      const active = definition.isActive(this.editor)
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-pressed', String(active))
    }
  }

  private getSelectionRect(): DOMRect | null {
    const domSelection = window.getSelection()
    if (domSelection && domSelection.rangeCount > 0) {
      const range = domSelection.getRangeAt(0)
      if (!range.collapsed && this.view.dom.contains(range.commonAncestorContainer)) {
        const rect = range.getBoundingClientRect()
        if (rect.width > 0 || rect.height > 0) return rect
      }
    }

    try {
      const { from, to } = this.view.state.selection
      const start = this.view.coordsAtPos(from)
      const end = this.view.coordsAtPos(to)
      const left = Math.min(start.left, end.left)
      const top = Math.min(start.top, end.top)
      const right = Math.max(start.right, end.right)
      const bottom = Math.max(start.bottom, end.bottom)
      return new DOMRect(left, top, right - left, bottom - top)
    } catch {
      return null
    }
  }

  private position(anchor: DOMRect) {
    const rect = this.element.getBoundingClientRect()
    const margin = 8
    let left = anchor.left + anchor.width / 2 - rect.width / 2
    let top = anchor.top - rect.height - 8

    if (top < margin) top = anchor.bottom + 8
    left = Math.min(left, window.innerWidth - rect.width - margin)
    left = Math.max(margin, left)
    top = Math.min(top, window.innerHeight - rect.height - margin)
    top = Math.max(margin, top)

    this.element.style.left = `${Math.round(left)}px`
    this.element.style.top = `${Math.round(top)}px`
  }
}
