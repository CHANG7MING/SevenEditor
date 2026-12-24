import type { Editor } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import type { EditorView } from '@tiptap/pm/view'
import { TextSelection } from '@tiptap/pm/state'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Plus,
  Trash2,
  createElement,
  type IconNode,
} from 'lucide'
import { MenuPopup } from '../menu/MenuPopup'
import { createDefaultSlashItems, slashMenuIcons } from '../slash-menu/items'
import type { SlashMenuItem, SlashMenuOptions } from '../slash-menu/types'
import { getSevenEditorLocale } from '../extensions/SevenLocale'
import { t, type SevenEditorLocale } from '../i18n'

export interface BlockActionContext {
  editor: Editor
  pos: number
  node: ProseMirrorNode
  /** The built-in action list before customization. */
  defaultItems: SlashMenuItem[]
}

export interface BlockControlsViewOptions {
  slashMenuOptions?: SlashMenuOptions
  insertItems?: SlashMenuItem[]
  actions?: (context: BlockActionContext) => SlashMenuItem[]
  drag?: boolean
}

interface BlockInfo {
  pos: number
  node: ProseMirrorNode
  element: HTMLElement
}

interface DraggingBlock {
  from: number
  to: number
  element: HTMLElement
}

const iconHtml = (node: IconNode, size = 16) =>
  createElement(node, { width: size, height: size }).outerHTML

const blockIcons = {
  duplicate: iconHtml(Copy),
  delete: iconHtml(Trash2),
  moveUp: iconHtml(ArrowUp),
  moveDown: iconHtml(ArrowDown),
}

const findChildIndex = (doc: ProseMirrorNode, pos: number) => {
  let offset = 0
  for (let index = 0; index < doc.childCount; index += 1) {
    const child = doc.child(index)
    if (offset === pos) return index
    offset += child.nodeSize
  }
  return -1
}

/**
 * Hover controls: "+" inserts a block below, the grip drags blocks and opens
 * the block action menu.
 */
export class BlockControlsView {
  private readonly editor: Editor
  private readonly view: EditorView
  private readonly root: HTMLDivElement
  private readonly plusButton: HTMLButtonElement
  private readonly gripButton: HTMLButtonElement
  private readonly insertMenu: MenuPopup
  private readonly blockMenu: MenuPopup
  private readonly dropIndicator: HTMLDivElement
  private readonly insertItems: SlashMenuItem[]
  private readonly locale: SevenEditorLocale
  private readonly actions?: (context: BlockActionContext) => SlashMenuItem[]
  private readonly dragEnabled: boolean
  private hovered: BlockInfo | null = null
  private dragging: DraggingBlock | null = null
  private dropTarget: { boundary: number } | null = null
  private hideTimer: number | null = null
  private holdControls = false
  private suppressClick = false
  private touchPinned = false
  private lastDoc: ProseMirrorNode

  private readonly handleEditorMouseMove = (event: MouseEvent) => {
    if (!this.editor.isEditable || this.dragging || this.holdControls) return
    const block = this.findBlockAtCoords(event.clientX, event.clientY)
    if (!block) {
      this.scheduleHide()
      return
    }
    this.clearHideTimer()
    this.hovered = block
    this.positionControls(block.element)
    this.root.hidden = false
  }

  private readonly handleEditorMouseLeave = () => {
    this.scheduleHide()
  }

  private readonly handleEditorTouchEnd = (event: TouchEvent) => {
    if (!this.editor.isEditable) return
    const touch = event.changedTouches[0]
    if (!touch) return
    const block = this.findBlockAtCoords(touch.clientX, touch.clientY)
    if (!block) {
      this.hideControls()
      return
    }
    this.touchPinned = true
    this.hovered = block
    this.clearHideTimer()
    this.positionControls(block.element)
    this.root.hidden = false
  }

  private readonly handleDocumentTouchStart = (event: TouchEvent) => {
    if (!this.touchPinned) return
    const target = event.target as Node | null
    if (target && (this.root.contains(target) || this.view.dom.contains(target))) return
    this.hideControls()
  }

  private readonly handleEditorDragLeave = (event: DragEvent) => {
    if (!this.dragging) return
    const related = event.relatedTarget as Node | null
    if (related && this.view.dom.contains(related)) return
    this.clearDropTarget()
  }

  private readonly handleControlsEnter = () => {
    this.clearHideTimer()
  }

  private readonly handleControlsLeave = () => {
    this.scheduleHide()
  }

  private readonly handleWindowScroll = (event?: Event) => {
    const target = event?.target as Element | null
    if (target && typeof target.closest === 'function' && target.closest('.seven-slash-menu, .seven-block-controls')) {
      return
    }
    if (this.dragging) return
    if (this.holdControls) {
      this.insertMenu.close()
      this.blockMenu.close()
      this.hideControls()
      return
    }
    if (this.hovered && this.hovered.element.isConnected) {
      this.positionControls(this.hovered.element)
      this.root.hidden = false
    } else {
      this.hideControls()
    }
  }

  private readonly handlePlusClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    const block = this.hovered
    if (!block || !this.editor.isEditable) return

    const { view } = this
    const { state } = view
    const paragraph = state.schema.nodes.paragraph
    if (!paragraph) return

    const insertPos = block.pos + block.node.nodeSize
    const transaction = state.tr.insert(insertPos, paragraph.create())
    const cursor = insertPos + 1
    transaction.setSelection(TextSelection.create(transaction.doc, cursor))

    this.holdControls = true
    this.clearHideTimer()
    view.dispatch(transaction)
    view.focus()

    const fallbackRect = this.plusButton.getBoundingClientRect()
    this.insertMenu.open({
      items: this.insertItems,
      range: { from: cursor, to: cursor },
      anchor: () => {
        const rect = this.plusButton.getBoundingClientRect()
        return rect.width || rect.height ? rect : fallbackRect
      },
    })
  }

  private readonly handleGripClick = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (this.suppressClick || this.dragging) return

    const block = this.hovered
    if (!block || !this.editor.isEditable) return

    this.holdControls = true
    this.clearHideTimer()
    this.blockMenu.open({
      items: this.createBlockMenuItems(block),
      range: { from: block.pos, to: block.pos + block.node.nodeSize },
      anchor: () => {
        const rect = this.gripButton.getBoundingClientRect()
        return rect.width || rect.height ? rect : null
      },
    })
  }

  private readonly handleDragStart = (event: DragEvent) => {
    if (!this.dragEnabled || !this.hovered || !this.editor.isEditable) {
      event.preventDefault()
      return
    }

    const block = this.hovered
    this.dragging = {
      from: block.pos,
      to: block.pos + block.node.nodeSize,
      element: block.element,
    }
    this.holdControls = true
    this.suppressClick = true
    this.clearHideTimer()
    this.clearDropTarget()

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', 'seven-editor-block')
    }
    block.element.classList.add('seven-block-dragging')
  }

  private readonly handleDragOver = (event: DragEvent) => {
    if (!this.dragging) return
    event.preventDefault()
    event.stopPropagation()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'

    const target = this.findBlockAtCoords(event.clientX, event.clientY)
    if (!target) {
      this.clearDropTarget()
      return
    }

    const rect = target.element.getBoundingClientRect()
    const after = event.clientY > rect.top + rect.height / 2
    const boundary = after ? target.pos + target.node.nodeSize : target.pos

    if (boundary >= this.dragging.from && boundary <= this.dragging.to) {
      this.clearDropTarget()
      return
    }

    this.dropTarget = { boundary }
    this.showDropIndicator(rect, after)
  }

  private readonly handleDrop = (event: DragEvent) => {
    if (!this.dragging) return
    event.preventDefault()
    event.stopPropagation()
    const dragging = this.dragging
    const target = this.dropTarget
    this.cleanupDrag()
    if (!target) return
    this.moveBlock(dragging.from, dragging.to, target.boundary)
  }

  private readonly handleDragEnd = () => {
    this.cleanupDrag()
    window.setTimeout(() => {
      this.suppressClick = false
    }, 0)
  }

  constructor(view: EditorView, editor: Editor, options: BlockControlsViewOptions = {}) {
    this.view = view
    this.editor = editor
    this.lastDoc = view.state.doc
    this.locale = getSevenEditorLocale(editor)
    this.insertItems =
      options.insertItems ??
      options.slashMenuOptions?.items ??
      createDefaultSlashItems({ ...(options.slashMenuOptions ?? {}), locale: this.locale })
    this.actions = options.actions
    this.dragEnabled = options.drag !== false

    const root = document.createElement('div')
    root.className = 'seven-block-controls'
    root.hidden = true
    root.contentEditable = 'false'
    this.root = root

    const plusButton = document.createElement('button')
    plusButton.type = 'button'
    plusButton.className = 'seven-block-controls__button'
    plusButton.title = t(this.locale, 'Add block below')
    plusButton.setAttribute('aria-label', plusButton.title)
    plusButton.innerHTML = iconHtml(Plus, 14)
    plusButton.addEventListener('mousedown', (event) => event.preventDefault())
    plusButton.addEventListener('click', this.handlePlusClick)
    this.plusButton = plusButton

    const gripButton = document.createElement('button')
    gripButton.type = 'button'
    gripButton.className = 'seven-block-controls__button seven-block-controls__grip'
    gripButton.title = t(this.locale, 'Drag to move · Click for block actions')
    gripButton.setAttribute('aria-label', t(this.locale, 'Block actions and drag handle'))
    gripButton.draggable = this.dragEnabled
    gripButton.innerHTML = iconHtml(GripVertical, 14)
    gripButton.addEventListener('click', this.handleGripClick)
    gripButton.addEventListener('dragstart', this.handleDragStart)
    gripButton.addEventListener('dragend', this.handleDragEnd)
    this.gripButton = gripButton

    root.appendChild(plusButton)
    root.appendChild(gripButton)
    document.body.appendChild(root)

    const dropIndicator = document.createElement('div')
    dropIndicator.className = 'seven-block-drop-indicator'
    dropIndicator.hidden = true
    this.dropIndicator = dropIndicator
    document.body.appendChild(dropIndicator)

    const menuClose = () => {
      this.holdControls = false
      this.touchPinned = false
      this.scheduleHide()
    }
    this.insertMenu = new MenuPopup(editor, {
      ariaLabel: t(this.locale, 'Insert block'),
      closeOnInput: true,
      onClose: menuClose,
    })
    this.blockMenu = new MenuPopup(editor, {
      ariaLabel: t(this.locale, 'Block actions'),
      closeOnInput: true,
      onClose: menuClose,
    })

    root.addEventListener('mouseenter', this.handleControlsEnter)
    root.addEventListener('mouseleave', this.handleControlsLeave)
    view.dom.addEventListener('mousemove', this.handleEditorMouseMove)
    view.dom.addEventListener('mouseleave', this.handleEditorMouseLeave)
    view.dom.addEventListener('touchend', this.handleEditorTouchEnd, { passive: true })
    document.addEventListener('touchstart', this.handleDocumentTouchStart, { capture: true, passive: true })
    document.addEventListener('dragover', this.handleDragOver, true)
    document.addEventListener('drop', this.handleDrop, true)
    document.addEventListener('dragleave', this.handleEditorDragLeave, true)
    window.addEventListener('scroll', this.handleWindowScroll, true)
    window.addEventListener('resize', this.handleWindowScroll)
  }

  update() {
    if (this.view.state.doc === this.lastDoc) return
    this.lastDoc = this.view.state.doc
    if (this.holdControls || this.dragging || this.touchPinned) return
    this.hideControls()
  }

  destroy() {
    this.clearHideTimer()
    this.insertMenu.destroy()
    this.blockMenu.destroy()
    this.root.remove()
    this.dropIndicator.remove()
    this.view.dom.removeEventListener('mousemove', this.handleEditorMouseMove)
    this.view.dom.removeEventListener('mouseleave', this.handleEditorMouseLeave)
    this.view.dom.removeEventListener('touchend', this.handleEditorTouchEnd)
    document.removeEventListener('touchstart', this.handleDocumentTouchStart, true)
    document.removeEventListener('dragover', this.handleDragOver, true)
    document.removeEventListener('drop', this.handleDrop, true)
    document.removeEventListener('dragleave', this.handleEditorDragLeave, true)
    window.removeEventListener('scroll', this.handleWindowScroll, true)
    window.removeEventListener('resize', this.handleWindowScroll)
  }

  private findBlockAtCoords(clientX: number, clientY: number): BlockInfo | null {
    const position = this.view.posAtCoords({ left: clientX, top: clientY })
    if (!position) return null
    return this.findBlockAtPos(position.pos)
  }

  private findBlockAtPos(pos: number): BlockInfo | null {
    const { doc } = this.view.state
    const $pos = doc.resolve(Math.min(pos, doc.content.size))
    if ($pos.depth < 1) return null

    const node = $pos.node(1)
    const blockPos = $pos.before(1)
    const dom = this.view.nodeDOM(blockPos)
    const element =
      dom instanceof HTMLElement ? dom : dom instanceof Node && dom.parentElement
    if (!element) return null

    return { pos: blockPos, node, element }
  }

  private positionControls(element: HTMLElement) {
    const rect = element.getBoundingClientRect()
    const top = rect.top + Math.min(28, rect.height) / 2 - 12
    this.root.style.left = `${Math.round(Math.max(8, rect.left - 52))}px`
    this.root.style.top = `${Math.round(Math.max(8, top))}px`
  }

  private createBlockMenuItems(block: BlockInfo): SlashMenuItem[] {
    const defaultItems = this.createDefaultBlockMenuItems(block)
    if (!this.actions) return defaultItems
    return this.actions({
      editor: this.editor,
      pos: block.pos,
      node: block.node,
      defaultItems,
    })
  }

  private createDefaultBlockMenuItems(block: BlockInfo): SlashMenuItem[] {
    const items: SlashMenuItem[] = [
      {
        id: 'duplicate',
        title: 'Duplicate',
        description: 'Create a copy right below',
        icon: blockIcons.duplicate,
        command: () => this.duplicateBlock(block),
      },
      {
        id: 'moveUp',
        title: 'Move up',
        description: 'Move this block up',
        icon: blockIcons.moveUp,
        command: () => this.moveBlockBy(block, -1),
      },
      {
        id: 'moveDown',
        title: 'Move down',
        description: 'Move this block down',
        icon: blockIcons.moveDown,
        command: () => this.moveBlockBy(block, 1),
      },
    ]

    if (block.node.isTextblock) {
      items.push(
        {
          id: 'turnIntoText',
          title: 'Turn into text',
          description: 'Plain paragraph',
          icon: slashMenuIcons.paragraph,
          command: () => this.turnInto(block, 'paragraph'),
        },
        {
          id: 'turnIntoHeading1',
          title: 'Turn into Heading 1',
          description: 'Big section heading',
          icon: slashMenuIcons.heading1,
          command: () => this.turnInto(block, 'heading', 1),
        },
        {
          id: 'turnIntoHeading2',
          title: 'Turn into Heading 2',
          description: 'Medium section heading',
          icon: slashMenuIcons.heading2,
          command: () => this.turnInto(block, 'heading', 2),
        },
        {
          id: 'turnIntoHeading3',
          title: 'Turn into Heading 3',
          description: 'Small section heading',
          icon: slashMenuIcons.heading3,
          command: () => this.turnInto(block, 'heading', 3),
        },
      )
    }

    items.push({
      id: 'delete',
      title: 'Delete',
      description: 'Remove this block',
      icon: blockIcons.delete,
      command: () => this.deleteBlock(block),
    })

    return items.map((item) => ({
      ...item,
      title: t(this.locale, item.title),
      description: t(this.locale, item.description),
    }))
  }

  private duplicateBlock(block: BlockInfo) {
    const { view } = this
    const { state } = view
    if (!state.doc.nodeAt(block.pos)) return
    const slice = state.doc.slice(block.pos, block.pos + block.node.nodeSize)
    const transaction = state.tr.insert(block.pos + block.node.nodeSize, slice.content)
    view.dispatch(transaction)
    view.focus()
  }

  private deleteBlock(block: BlockInfo) {
    const { view } = this
    const { state } = view
    if (!state.doc.nodeAt(block.pos)) return
    const transaction = state.tr
    if (state.doc.childCount === 1) {
      const paragraph = state.schema.nodes.paragraph
      if (!paragraph) return
      transaction.replaceWith(block.pos, block.pos + block.node.nodeSize, paragraph.create())
    } else {
      transaction.delete(block.pos, block.pos + block.node.nodeSize)
    }
    view.dispatch(transaction)
    view.focus()
  }

  private moveBlockBy(block: BlockInfo, direction: -1 | 1) {
    const { view } = this
    const { state } = view
    const { doc } = state
    const index = findChildIndex(doc, block.pos)
    const targetIndex = index + direction
    if (index < 0 || targetIndex < 0 || targetIndex >= doc.childCount) return

    const slice = doc.slice(block.pos, block.pos + block.node.nodeSize)
    const transaction = state.tr
    transaction.delete(block.pos, block.pos + block.node.nodeSize)
    if (direction < 0) {
      const previous = doc.child(index - 1)
      transaction.insert(block.pos - previous.nodeSize, slice.content)
    } else {
      const next = doc.child(index + 1)
      transaction.insert(block.pos + next.nodeSize, slice.content)
    }
    view.dispatch(transaction)
    view.focus()
  }

  private turnInto(block: BlockInfo, type: 'paragraph' | 'heading', level?: number) {
    const { view } = this
    const { state } = view
    if (!block.node.isTextblock) return
    const targetType = state.schema.nodes[type]
    if (!targetType) return
    const attrs = type === 'heading' ? { ...block.node.attrs, level: level ?? 1 } : null
    const transaction = state.tr.setNodeMarkup(block.pos, targetType, attrs)
    view.dispatch(transaction)
    view.focus()
  }

  private moveBlock(from: number, to: number, boundary: number) {
    const { view } = this
    const { state } = view
    const slice = state.doc.slice(from, to)
    const transaction = state.tr
    transaction.delete(from, to)
    const mapped = transaction.mapping.mapResult(boundary, 1)
    if (mapped.deleted) return
    transaction.replaceRange(mapped.pos, mapped.pos, slice)
    view.dispatch(transaction)
  }

  private showDropIndicator(rect: DOMRect, after: boolean) {
    this.dropIndicator.hidden = false
    this.dropIndicator.style.left = `${Math.round(rect.left)}px`
    this.dropIndicator.style.width = `${Math.round(rect.width)}px`
    this.dropIndicator.style.top = `${Math.round(after ? rect.bottom - 2 : rect.top - 2)}px`
  }

  private clearDropTarget() {
    this.dropTarget = null
    this.dropIndicator.hidden = true
  }

  private cleanupDrag() {
    if (this.dragging) {
      this.dragging.element.classList.remove('seven-block-dragging')
      this.dragging = null
    }
    this.clearDropTarget()
    this.holdControls = false
    this.hovered = null
    this.hideControls()
  }

  private scheduleHide() {
    if (this.holdControls || this.dragging || this.touchPinned) return
    this.clearHideTimer()
    this.hideTimer = window.setTimeout(() => {
      this.hideTimer = null
      if (this.holdControls || this.dragging || this.touchPinned) return
      this.hideControls()
    }, 120)
  }

  private clearHideTimer() {
    if (this.hideTimer === null) return
    window.clearTimeout(this.hideTimer)
    this.hideTimer = null
  }

  private hideControls() {
    this.root.hidden = true
    this.hovered = null
    this.touchPinned = false
  }
}
