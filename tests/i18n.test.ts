import { describe, expect, it } from 'vitest'
import { resolveSevenLocale, t } from '../src/i18n'
import { createDefaultSlashItems } from '../src/slash-menu/items'

describe('editor locale', () => {
  it('resolves the built-in locales', () => {
    expect(resolveSevenLocale('en')).toBe('en')
    expect(resolveSevenLocale('zh-CN')).toBe('zh-CN')
    expect(resolveSevenLocale('zh-TW')).toBe('zh-CN')
    expect(resolveSevenLocale(undefined)).toBe('en')
  })

  it('translates known editor labels and keeps technical terms', () => {
    expect(t('zh-CN', 'Undo')).toBe('撤销')
    expect(t('zh-CN', 'Heading 1')).toBe('标题 1')
    expect(t('zh-CN', 'Command<toggleBold>')).toBe('Command<toggleBold>')
    expect(t('en', 'Undo')).toBe('Undo')
  })

  it('localizes the default slash menu', () => {
    const items = createDefaultSlashItems({ locale: 'zh-CN' })
    expect(items[0].title).toBe('正文')
    expect(items[0].description).toBe('直接开始输入正文')
    expect(items[1].title).toBe('标题 1')
  })
})
