import { describe, expect, it } from 'vitest'
import { filterSlashItems, matchSlashTrigger } from '../src/slash-menu/detect'
import { createDefaultSlashItems } from '../src/slash-menu/items'

describe('matchSlashTrigger', () => {
  it('detects a slash at the start of a line', () => {
    expect(matchSlashTrigger('/')).toEqual({ query: '', slashOffset: 0 })
    expect(matchSlashTrigger('/head')).toEqual({ query: 'head', slashOffset: 0 })
  })

  it('detects a slash after whitespace', () => {
    expect(matchSlashTrigger('hello /im')).toEqual({ query: 'im', slashOffset: 6 })
  })

  it('ignores slashes inside words and URLs', () => {
    expect(matchSlashTrigger('foo/bar')).toBeNull()
    expect(matchSlashTrigger('https://example.com')).toBeNull()
  })

  it('ignores an empty second slash', () => {
    expect(matchSlashTrigger('//')).toBeNull()
  })
})

describe('filterSlashItems', () => {
  const items = [
    { title: 'Heading 1', keywords: ['h1'] },
    { title: 'Table', keywords: ['grid'] },
    { title: 'Task List', keywords: ['todo'] },
  ]

  it('returns all items for an empty query', () => {
    expect(filterSlashItems(items, '')).toBe(items)
  })

  it('matches titles and keywords case-insensitively', () => {
    expect(filterSlashItems(items, 'H1')).toEqual([items[0]])
    expect(filterSlashItems(items, 'TODO')).toEqual([items[2]])
    expect(filterSlashItems(items, 'table')).toEqual([items[1]])
  })

  it('returns an empty list for no match', () => {
    expect(filterSlashItems(items, 'zzz')).toEqual([])
  })
})

describe('default slash items', () => {
  it('includes math and mermaid commands by default', () => {
    const ids = createDefaultSlashItems().map((item) => item.id)
    expect(ids).toEqual(expect.arrayContaining(['inlineMath', 'mathBlock', 'mermaid', 'table', 'image']))
  })

  it('can hide math commands when math is disabled', () => {
    const ids = createDefaultSlashItems({ includeMath: false }).map((item) => item.id)
    expect(ids).not.toContain('inlineMath')
    expect(ids).not.toContain('mathBlock')
    expect(ids).toContain('mermaid')
  })
})
