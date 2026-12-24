export interface SevenFontOption {
  id: string
  label: string
  /** CSS font-family value applied to the selection. */
  family: string
  /** License note shown in the toolbar menu. */
  license: string
}

/**
 * Curated fonts that are free for commercial use.
 * SevenEditor does not bundle font files; the toolbar only writes a CSS
 * font-family value, so load the families you want to offer in your app.
 */
export const SEVEN_EDITOR_FONTS: SevenFontOption[] = [
  {
    id: 'system',
    label: 'System UI',
    family:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif',
    license: 'System fonts',
  },
  {
    id: 'inter',
    label: 'Inter',
    family: '"Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'noto-sans-sc',
    label: 'Noto Sans SC',
    family: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'noto-serif-sc',
    label: 'Noto Serif SC',
    family: '"Noto Serif SC", "Songti SC", SimSun, serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'source-sans',
    label: 'Source Sans 3',
    family: '"Source Sans 3", "Source Sans Pro", ui-sans-serif, sans-serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'roboto',
    label: 'Roboto',
    family: 'Roboto, Arial, sans-serif',
    license: 'Apache License 2.0',
  },
  {
    id: 'open-sans',
    label: 'Open Sans',
    family: '"Open Sans", Arial, sans-serif',
    license: 'Apache License 2.0',
  },
  {
    id: 'lora',
    label: 'Lora',
    family: 'Lora, Georgia, "Times New Roman", serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'merriweather',
    label: 'Merriweather',
    family: 'Merriweather, Georgia, "Times New Roman", serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'playfair-display',
    label: 'Playfair Display',
    family: '"Playfair Display", Georgia, "Times New Roman", serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'lxgw-wenkai',
    label: 'LXGW WenKai',
    family: '"LXGW WenKai", "Kaiti SC", KaiTi, serif',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'jetbrains-mono',
    label: 'JetBrains Mono',
    family: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    license: 'SIL Open Font License 1.1',
  },
  {
    id: 'fira-code',
    label: 'Fira Code',
    family: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    license: 'SIL Open Font License 1.1',
  },
]

export const SEVEN_EDITOR_FONT_SIZES = [
  '12px',
  '14px',
  '16px',
  '18px',
  '20px',
  '24px',
  '28px',
  '32px',
  '40px',
  '48px',
]

export interface SevenColorOption {
  name: string
  value: string
}

export const SEVEN_EDITOR_TEXT_COLORS: SevenColorOption[] = [
  { name: 'Default', value: '' },
  { name: 'Ink', value: '#111827' },
  { name: 'Slate', value: '#475569' },
  { name: 'Gray', value: '#6b7280' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Lime', value: '#65a30d' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Teal', value: '#0d9488' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Violet', value: '#7c3aed' },
  { name: 'Fuchsia', value: '#c026d3' },
  { name: 'Pink', value: '#db2777' },
]

export const SEVEN_EDITOR_HIGHLIGHT_COLORS: SevenColorOption[] = [
  { name: 'No highlight', value: '' },
  { name: 'Yellow', value: '#fef08a' },
  { name: 'Amber', value: '#fde68a' },
  { name: 'Red', value: '#fecaca' },
  { name: 'Pink', value: '#fbcfe8' },
  { name: 'Purple', value: '#e9d5ff' },
  { name: 'Indigo', value: '#c7d2fe' },
  { name: 'Blue', value: '#bfdbfe' },
  { name: 'Cyan', value: '#a5f3fc' },
  { name: 'Green', value: '#bbf7d0' },
  { name: 'Lime', value: '#d9f99d' },
]
