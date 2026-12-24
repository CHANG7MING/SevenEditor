import type { Editor } from '@tiptap/core'
import type { EditorView } from '@tiptap/pm/view'
import { filterSlashItems, matchSlashTrigger } from './detect'
import { createDefaultSlashItems } from './items'
import type { SlashMenuItem, SlashMenuOptions } from './types'

interface TriggerState {
  from: number
  to: number
  query: string
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

export class SlashMenuView {
  private readonly editor: Editor
  private readonly view: EditorView
  private readonly items: SlashMenuItem[]
  private readonly element: HTMLDivElement
  private state: TriggerState | null = null
  private filtered: SlashMenuItem[] = []
  private activeIndex = 0

  private readonly handleDocumentMouseDown = (event: MouseEvent) => {
    if (!this.state) return
    const target = event.target as Node | null
    if (target && this.element.contains(target)) return
    this.close()
  }

  private readonly handleViewportChange = () => {
    if (this.state) this.position()
  }

  private readonly handleEditorBlur = () => {
    this.close()
  }

  constructor(view: EditorView, editor: Editor, options: SlashMenuOptions) {
    this.view = view
    this.editor = editor
    this.items = options.items ?? createDefaultSlashItems(options)

    const element = document.createElement('div')
    element.className = 'seven-slash-menu'
    element.hidden = true
    element.setAttribute('role', 'listbox')
    element.setAttribute('aria-label', 'Insert block')
    this.element = element
    document.body.appendChild(element)

    document.addEventListener('mousedown', this.handleDocumentMouseDown, true)
    window.addEventListener('resize', this.handleViewportChange)
    window.addEventListener('scroll', this.handleViewportChange, true)
    editor.on('blur', this.handleEditorBlur)
  }

  sync() {
    if (!this.editor.isEditable) {
      this.close()
      return
    }

    const next = this.detect()
    if (!next) {
      this.close()
      return
    }

    const changed =
      !this.state ||
      this.state.from !== next.from ||
      this.state.to !== next.to ||
      this.state.query !== next.query
    this.state = next
    this.filtered = filterSlashItems(this.items, next.query)

    if (this.filtered.length === 0) {
      this.hide()
      return
    }

    if (changed) this.activeIndex = 0
    this.activeIndex = Math.min(this.activeIndex, this.filtered.length - 1)
    this.render()
    this.show()
    this.position()
  }

  handleKeyDown(event: KeyboardEvent): boolean {
    if (!this.state || this.element.hidden || this.filtered.length === 0) return false

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        this.move(1)
        return true
      case 'ArrowUp':
        event.preventDefault()
        this.move(-1)
        return true
      case 'Enter':
        event.preventDefault()
        this.execute(this.filtered[this.activeIndex])
        return true
      case 'Escape':
        event.preventDefault()
        this.close()
        return true
      default:
        return false
    }
  }

  destroy() {
    this.close()
    document.removeEventListener('mousedown', this.handleDocumentMouseDown, true)
    window.removeEventListener('resize', this.handleViewportChange)
    window.removeEventListener('scroll', this.handleViewportChange, true)
    this.editor.off('blur', this.handleEditorBlur)
    this.element.remove()
  }

  private detect(): TriggerState | null {
    const { selection } = this.view.state
    if (!selection.empty) return null

    const { $from } = selection
    if (!$from.parent.isTextblock) return null
    if ($from.parent.type.spec.code) return null

    const text = $from.parent.textBetween(0, $from.parentOffset, undefined, '\ufffc')
    const match = matchSlashTrigger(text)
    if (!match) return null

    return {
      from: $from.start() + match.slashOffset,
      to: $from.pos,
      query: match.query,
    }
  }

  private render() {
    this.element.replaceChildren()

    this.filtered.forEach((item, index) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'seven-slash-menu__item'
      button.dataset.id = item.id
      button.setAttribute('role', 'option')
      button.setAttribute('aria-selected', String(index === this.activeIndex))
      button.innerHTML =
        `<span class="seven-slash-menu__icon">${item.icon}</span>` +
        `<span class="seven-slash-menu__text">` +
        `<span class="seven-slash-menu__title">${escapeHtml(item.title)}</span>` +
        `<span class="seven-slash-menu__description">${escapeHtml(item.description)}</span>` +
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
        this.execute(item)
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
    const length = this.filtered.length
    if (length === 0) return
    this.activeIndex = (this.activeIndex + delta + length) % length
    this.updateActive()
  }

  private execute(item: SlashMenuItem | undefined) {
    if (!item || !this.state) return
    const range = { from: this.state.from, to: this.state.to }
    this.close()
    item.command({ editor: this.editor, range })
  }

  private position() {
    if (!this.state) return

    let coordinates: { left: number; right: number; top: number; bottom: number }
    try {
      coordinates = this.view.coordsAtPos(this.state.to)
    } catch {
      return
    }

    const margin = 8
    const rect = this.element.getBoundingClientRect()
    let left = coordinates.left
    let top = coordinates.bottom + 6

    if (left + rect.width > window.innerWidth - margin) {
      left = window.innerWidth - rect.width - margin
    }
    if (top + rect.height > window.innerHeight - margin) {
      top = coordinates.top - rect.height - 6
    }

    this.element.style.left = `${Math.round(Math.max(margin, left))}px`
    this.element.style.top = `${Math.round(Math.max(margin, top))}px`
  }

  private show() {
    this.element.hidden = false
  }

  private hide() {
    this.element.hidden = true
  }

  private close() {
    this.state = null
    this.filtered = []
    this.activeIndex = 0
    this.element.hidden = true
    this.element.replaceChildren()
  }
}
