import type { Editor } from '@tiptap/core'

export interface SlashMenuRange {
  from: number
  to: number
}

export interface SlashMenuCommandProps {
  editor: Editor
  range: SlashMenuRange
}

export interface SlashMenuItem {
  id: string
  title: string
  description: string
  /** Extra search terms matched by the slash menu filter. */
  keywords?: string[]
  /** Raw HTML rendered as the item icon. */
  icon: string
  command: (props: SlashMenuCommandProps) => void
}

export interface SlashMenuOptions {
  /** Replace the built-in items. */
  items?: SlashMenuItem[]
  /**
   * Custom image picker for the built-in Image command.
   * Defaults to window.prompt asking for an image URL.
   */
  requestImageUrl?: () => string | null | Promise<string | null>
}
