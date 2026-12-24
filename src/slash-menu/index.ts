import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { SlashMenuView } from './menu'
import type { SlashMenuOptions } from './types'

export const slashMenuPluginKey = new PluginKey('sevenSlashMenu')

export const SlashMenu = Extension.create<SlashMenuOptions>({
  name: 'sevenSlashMenu',

  addOptions() {
    return {}
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const options = this.options
    let menu: SlashMenuView | null = null

    return [
      new Plugin({
        key: slashMenuPluginKey,
        view: (view) => {
          menu = new SlashMenuView(view, editor, options)
          return {
            update: () => menu?.sync(),
            destroy: () => {
              menu?.destroy()
              menu = null
            },
          }
        },
        props: {
          handleKeyDown: (_view, event) => menu?.handleKeyDown(event) ?? false,
        },
      }),
    ]
  },
})

export { SlashMenuView } from './menu'
export { createDefaultSlashItems } from './items'
export { filterSlashItems, matchSlashTrigger } from './detect'
export type {
  SlashMenuCommandProps,
  SlashMenuItem,
  SlashMenuOptions,
  SlashMenuRange,
} from './types'
