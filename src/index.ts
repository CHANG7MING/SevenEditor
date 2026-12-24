export {
  createSevenEditor,
  createSevenEditorExtensions,
  DEFAULT_PLACEHOLDER,
} from './editor'
export { getMarkdown, setMarkdown } from './markdown'
export {
  HeadingFoldExtension,
  getHeadingFoldSections,
} from './extensions/HeadingFoldExtension'
export {
  SlashMenu,
  SlashMenuView,
  createDefaultSlashItems,
  filterSlashItems,
  matchSlashTrigger,
  slashMenuPluginKey,
} from './slash-menu'
export type { Editor } from '@tiptap/core'
export type { CreateSevenEditorOptions, SevenEditorExtensionOptions } from './types'
export type {
  SlashMenuCommandProps,
  SlashMenuItem,
  SlashMenuOptions,
  SlashMenuRange,
} from './slash-menu'
