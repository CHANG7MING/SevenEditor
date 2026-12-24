import { describe, expect, it } from 'vitest'
import { getHeadingFoldSections } from '../src/extensions/HeadingFoldExtension'

describe('getHeadingFoldSections', () => {
  it('ends a section at the next heading of the same or higher level', () => {
    const sections = getHeadingFoldSections([
      { pos: 0, nodeSize: 3, type: 'heading', level: 1 },
      { pos: 3, nodeSize: 4, type: 'paragraph' },
      { pos: 7, nodeSize: 3, type: 'heading', level: 2 },
      { pos: 10, nodeSize: 4, type: 'paragraph' },
      { pos: 14, nodeSize: 3, type: 'heading', level: 3 },
      { pos: 17, nodeSize: 4, type: 'paragraph' },
      { pos: 21, nodeSize: 3, type: 'heading', level: 1 },
      { pos: 24, nodeSize: 4, type: 'paragraph' },
    ])

    expect(sections).toEqual([
      { headingPos: 0, contentPositions: [3, 7, 10, 14, 17] },
      { headingPos: 7, contentPositions: [10, 14, 17] },
      { headingPos: 14, contentPositions: [17] },
      { headingPos: 21, contentPositions: [24] },
    ])
  })

  it('keeps empty sections and ignores non-heading blocks', () => {
    expect(
      getHeadingFoldSections([
        { pos: 0, nodeSize: 3, type: 'heading', level: 2 },
        { pos: 3, nodeSize: 3, type: 'heading', level: 2 },
        { pos: 6, nodeSize: 4, type: 'paragraph' },
      ]),
    ).toEqual([
      { headingPos: 0, contentPositions: [] },
      { headingPos: 3, contentPositions: [6] },
    ])
  })
})
