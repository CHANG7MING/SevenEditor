import type { Editor } from '@tiptap/core'
import type { SlashMenuItem, SlashMenuRange } from '../slash-menu/types'

export interface MenuPopupOptions {
  ariaLabel?: string
  /** Close the menu when the user types (used by the + / block menus). */
  closeOnInput?: boolean
  /** Keep the menu open while interacting with the editor itself (slash menu). */
  keepOpenOnEditorClick?: boolean
  onClose?: () => void
}

export interface MenuPopupOpenOptions {
  items: SlashMenuItem[]
  range: SlashMenuRange
  anchor: () => DOMRect | null
}

let activePopup: MenuPopup | null = null

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/**
 * A floating command menu positioned next to a DOM rect.
 * Used by the slash menu, the "+" insert menu and the block action menu.
 */
export class MenuPopup {
  private readonly editor: Editor
  private readonly element: HTMLDivElement
  private readonly closeOnInput: boolean
  private readonly keepOpenOnEditorClick: boolean
  private readonly onClose?: () => void
  private items: SlashMenuItem[] = []
  private range: SlashMenuRange | null = null
  private anchor: (() => DOMRect | null) | null = null
  private activeIndex = 0
  private signature = ''
  private opened = false

  private readonly handleDocumentMouseDown = (event: MouseEvent) => {
    if (!this.opened) return
    const target = event.target as Node | null
    if (target && this.element.contains(target)) return
    if (this.keepOpenOnEditorClick && target && this.editor.view.dom.contains(target)) return
    this.close()
  }

  private readonly handleViewportChange = () => {
    if (this.opened) this.position()
  }

  private readonly handleKeyDown = (event: KeyboardEvent) => {
    if (!this.opened || this.items.length === 0 || event.isComposing) return

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        this.move(1)
        return
      case 'ArrowUp':
        event.preventDefault()
        this.move(-1)
        return
      case 'Enter': {
        event.preventDefault()
        this.select(this.items[this.activeIndex])
        return
      }
      case 'Escape':
        event.preventDefault()
        this.close()
        return
      case 'Backspace':
      case 'Delete':
        if (this.closeOnInput) this.close()
        return
      default:
        if (
          this.closeOnInput &&
          event.key.length === 1 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey
        ) {
          this.close()
        }
    }
  }

  constructor(editor: Editor, options: MenuPopupOptions) {
    this.editor = editor
    this.closeOnInput = options.closeOnInput ?? true
    this.keepOpenOnEditorClick = options.keepOpenOnEditorClick ?? false
    this.onClose = options.onClose

    const element = document.createElement('div')
    element.className = 'seven-slash-menu'
    element.hidden = true
    element.setAttribute('role', 'listbox')
    if (options.ariaLabel) element.setAttribute('aria-label', options.ariaLabel)
    this.element = element
    document.body.appendChild(element)

    document.addEventListener('mousedown', this.handleDocumentMouseDown, true)
    window.addEventListener('resize', this.handleViewportChange)
    window.addEventListener('scroll', this.handleViewportChange, true)
  }

  open(options: MenuPopupOpenOptions) {
    if (activePopup && activePopup !== this) activePopup.close()
    activePopup = this

    const wasOpen = this.opened
    const previousId = wasOpen ? this.items[this.activeIndex]?.id : undefined
    this.items = options.items
    this.range = options.range
    this.anchor = options.anchor

    const signature = options.items.map((item) => item.id).join('|')
    if (!wasOpen) {
      this.activeIndex = 0
    } else if (previousId) {
      const index = this.items.findIndex((item) => item.id === previousId)
      this.activeIndex =
        index >= 0 ? index : Math.min(this.activeIndex, Math.max(0, this.items.length - 1))
    }

    if (!wasOpen || signature !== this.signature) {
      this.signature = signature
      this.render()
    } else {
      this.updateActive()
    }

    if (this.items.length === 0) {
      this.close()
      return
    }

    if (!wasOpen) {
      this.opened = true
      window.addEventListener('keydown', this.handleKeyDown, true)
    }

    this.element.hidden = false
    this.position()
  }

  close() {
    if (!this.opened) {
      this.element.hidden = true
      return
    }

    this.opened = false
    this.range = null
    this.anchor = null
    this.signature = ''
    this.element.hidden = true
    this.element.replaceChildren()
    window.removeEventListener('keydown', this.handleKeyDown, true)
    if (activePopup === this) activePopup = null
    this.onClose?.()
  }

  destroy() {
    this.close()
    document.removeEventListener('mousedown', this.handleDocumentMouseDown, true)
    window.removeEventListener('resize', this.handleViewportChange)
    window.removeEventListener('scroll', this.handleViewportChange, true)
    this.element.remove()
    if (activePopup === this) activePopup = null
  }

  private render() {
    this.element.replaceChildren()
    this.items.forEach((item, index) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'seven-slash-menu__item'
      button.dataset.id = item.id
      button.setAttribute('role', 'option')
      button.setAttribute('aria-selected', String(index === this.activeIndex))
      const description = item.description
        ? `<span class="seven-slash-menu__description">${escapeHtml(item.description)}</span>`
        : ''
      const icon = item.icon
        ? `<span class="seven-slash-menu__icon">${item.icon}</span>`
        : ''
      button.classList.toggle('seven-slash-menu__item--no-icon', !item.icon)
      button.innerHTML =
        icon +
        `<span class="seven-slash-menu__text">` +
        `<span class="seven-slash-menu__title">${escapeHtml(item.title)}</span>` +
        description +
        `</span>`

      button.addEventListener('mousedown', (event) => {
        event.preventDefault()
        event.stopPropagation()
      })
      button.addEventListener('mouseenter', () => {
        if (this.activeIndex === index) return
        this.activeIndex = index
        this.updateActive()
      })
      button.addEventListener('click', (event) => {
        event.preventDefault()
        this.select(item)
      })
      this.element.appendChild(button)
    })
  }

  private updateActive() {
    const buttons = this.element.querySelectorAll<HTMLButtonElement>('.seven-slash-menu__item')
    buttons.forEach((button, index) => {
      const active = index === this.activeIndex
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-selected', String(active))
      if (active) button.scrollIntoView({ block: 'nearest' })
    })
  }

  private move(delta: number) {
    const length = this.items.length
    if (length === 0) return
    this.activeIndex = (this.activeIndex + delta + length) % length
    this.updateActive()
  }

  private select(item: SlashMenuItem | undefined) {
    if (!item || !this.range) return
    const range = this.range
    this.close()
    item.command({ editor: this.editor, range })
  }

  private position() {
    if (!this.anchor) return

    let anchorRect: DOMRect | null
    try {
      anchorRect = this.anchor()
    } catch {
      anchorRect = null
    }

    if (!anchorRect) {
      this.close()
      return
    }

    const margin = 8
    const rect = this.element.getBoundingClientRect()
    let left = anchorRect.left
    let top = anchorRect.bottom + 6

    if (left + rect.width > window.innerWidth - margin) {
      left = window.innerWidth - rect.width - margin
    }
    if (top + rect.height > window.innerHeight - margin) {
      top = anchorRect.top - rect.height - 6
    }

    this.element.style.left = `${Math.round(Math.max(margin, left))}px`
    this.element.style.top = `${Math.round(Math.max(margin, top))}px`
  }
}
