import { describe, expect, it } from 'vitest'
import {
  SEVEN_EDITOR_FONTS,
  SEVEN_EDITOR_FONT_SIZES,
  SEVEN_EDITOR_HIGHLIGHT_COLORS,
  SEVEN_EDITOR_TEXT_COLORS,
} from '../src/fonts'

describe('font and color presets', () => {
  it('only ships commercially usable font families with a license note', () => {
    for (const font of SEVEN_EDITOR_FONTS) {
      expect(font.family.length).toBeGreaterThan(0)
      expect(font.license).toMatch(/OFL|Open Font|Apache|System/i)
    }
  })

  it('provides ascending font sizes and default color options', () => {
    const sizes = SEVEN_EDITOR_FONT_SIZES.map((size) => Number.parseInt(size, 10))
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
    expect(SEVEN_EDITOR_TEXT_COLORS[0].value).toBe('')
    expect(SEVEN_EDITOR_HIGHLIGHT_COLORS[0].value).toBe('')
  })
})
