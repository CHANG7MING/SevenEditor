import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { SlashMenuItem, SlashMenuOptions } from '../slash-menu/types'
import {
  BlockControlsView,
  type BlockActionContext,
  type BlockControlsViewOptions,
} from './BlockControlsView'

export interface BlockControlsOptions {
  enabled?: boolean
  slashMenuOptions?: SlashMenuOptions
  /** Replace the items shown by the "+" insert menu. */
  insertItems?: SlashMenuItem[]
  /** Customize the drag-handle action menu. */
  actions?: (context: BlockActionContext) => SlashMenuItem[]
  /** Enable block dragging with the grip handle. Defaults to true. */
  drag?: boolean
}

export const blockControlsPluginKey = new PluginKey('sevenBlockControls')

export const BlockControls = Extension.create<BlockControlsOptions>({
  name: 'sevenBlockControls',

  addOptions() {
    return { enabled: true }
  },

  addProseMirrorPlugins() {
    if (this.options.enabled === false) return []
    const editor = this.editor
    const options = this.options
    let controls: BlockControlsView | null = null

    return [
      new Plugin({
        key: blockControlsPluginKey,
        view: (view) => {
          const viewOptions: BlockControlsViewOptions = {
            slashMenuOptions: options.slashMenuOptions,
            insertItems: options.insertItems,
            actions: options.actions,
            drag: options.drag,
          }
          controls = new BlockControlsView(view, editor, viewOptions)
          return {
            update: () => controls?.update(),
            destroy: () => {
              controls?.destroy()
              controls = null
            },
          }
        },
      }),
    ]
  },
})

export type { BlockActionContext } from './BlockControlsView'
