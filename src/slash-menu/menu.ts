import type { Editor } from '@tiptap/core'
import type { EditorView } from '@tiptap/pm/view'
import { MenuPopup } from '../menu/MenuPopup'
import { filterSlashItems, matchSlashTrigger } from './detect'
import { createDefaultSlashItems } from './items'
import type { SlashMenuItem, SlashMenuOptions } from './types'
import { getSevenEditorLocale } from '../extensions/SevenLocale'
import { t } from '../i18n'

interface TriggerState {
  from: number
  to: number
  query: string
}

export class SlashMenuView {
  private readonly editor: Editor
  private readonly view: EditorView
  private readonly items: SlashMenuItem[]
  private readonly menu: MenuPopup
  private state: TriggerState | null = null

  private readonly handleEditorBlur = () => {
    this.close()
  }

  constructor(view: EditorView, editor: Editor, options: SlashMenuOptions) {
    this.view = view
    this.editor = editor
    const locale = options.locale ?? getSevenEditorLocale(editor)
    this.items = options.items ?? createDefaultSlashItems({ ...options, locale })
    this.menu = new MenuPopup(editor, {
      ariaLabel: t(locale, 'Insert block'),
      closeOnInput: false,
      keepOpenOnEditorClick: true,
    })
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

    this.state = next
    const items = filterSlashItems(this.items, next.query)

    if (items.length === 0) {
      this.menu.close()
      return
    }

    this.menu.open({
      items,
      range: { from: next.from, to: next.to },
      anchor: () => {
        const coords = this.view.coordsAtPos(next.to)
        return new DOMRect(
          coords.left,
          coords.top,
          Math.max(0, coords.right - coords.left),
          Math.max(0, coords.bottom - coords.top),
        )
      },
    })
  }

  destroy() {
    this.close()
    this.menu.destroy()
    this.editor.off('blur', this.handleEditorBlur)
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

  private close() {
    this.state = null
    this.menu.close()
  }
}
