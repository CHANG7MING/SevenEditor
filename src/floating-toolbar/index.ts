import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import {
  FloatingToolbarView,
  createDefaultFloatingToolbarItems,
  type FloatingToolbarItem,
  type FloatingToolbarMenuOption,
} from './FloatingToolbarView'

export interface FloatingToolbarOptions {
  enabled?: boolean
  /** Replace the default floating toolbar buttons. */
  items?: FloatingToolbarItem[]
}

export const floatingToolbarPluginKey = new PluginKey('sevenFloatingToolbar')

export const FloatingToolbar = Extension.create<FloatingToolbarOptions>({
  name: 'sevenFloatingToolbar',

  addOptions() {
    return { enabled: true }
  },

  addProseMirrorPlugins() {
    if (this.options.enabled === false) return []
    const editor = this.editor
    const options = this.options
    let toolbar: FloatingToolbarView | null = null

    return [
      new Plugin({
        key: floatingToolbarPluginKey,
        view: (view) => {
          toolbar = new FloatingToolbarView(view, editor, options.items)
          return {
            update: () => toolbar?.sync(),
            destroy: () => {
              toolbar?.destroy()
              toolbar = null
            },
          }
        },
      }),
    ]
  },
})

export { createDefaultFloatingToolbarItems }
export type { FloatingToolbarItem, FloatingToolbarMenuOption }
