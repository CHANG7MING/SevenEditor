import { Extension } from '@tiptap/core'
import { resolveSevenLocale, type SevenEditorLocale } from '../i18n'

export interface SevenLocaleOptions {
  locale?: SevenEditorLocale
}

export const SevenLocale = Extension.create<SevenLocaleOptions>({
  name: 'sevenLocale',

  addOptions() {
    return { locale: 'en' }
  },

  addStorage() {
    return { locale: resolveSevenLocale(this.options.locale) }
  },
})

export const getSevenEditorLocale = (editor: unknown): SevenEditorLocale => {
  const storage = (editor as { storage?: Record<string, any> } | null | undefined)
    ?.storage
  return resolveSevenLocale(storage?.sevenLocale?.locale)
}
