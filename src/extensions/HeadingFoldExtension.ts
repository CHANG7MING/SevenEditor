import { Extension } from '@tiptap/core'
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { getSevenEditorLocale } from './SevenLocale'
import { t, type SevenEditorLocale } from '../i18n'

export type HeadingFoldBlock = {
  pos: number
  nodeSize: number
  type: string
  level?: number
}

export type HeadingFoldSection = {
  headingPos: number
  contentPositions: number[]
}

type HeadingFoldPluginState = {
  collapsed: Set<number>
  decorations: DecorationSet
}

const headingFoldPluginKey = new PluginKey<HeadingFoldPluginState>('sevenHeadingFold')

/**
 * A heading controls everything after it until the next heading of the same
 * or a higher level.
 */
export const getHeadingFoldSections = (blocks: HeadingFoldBlock[]): HeadingFoldSection[] => {
  const sections: HeadingFoldSection[] = []

  blocks.forEach((block, index) => {
    if (block.type !== 'heading' || !block.level) return

    const contentPositions: number[] = []
    for (let nextIndex = index + 1; nextIndex < blocks.length; nextIndex += 1) {
      const nextBlock = blocks[nextIndex]
      if (nextBlock.type === 'heading' && nextBlock.level && nextBlock.level <= block.level) {
        break
      }
      contentPositions.push(nextBlock.pos)
    }

    sections.push({ headingPos: block.pos, contentPositions })
  })

  return sections
}

const readTopLevelBlocks = (doc: any): HeadingFoldBlock[] => {
  const blocks: HeadingFoldBlock[] = []
  doc.forEach((node: any, pos: number) => {
    blocks.push({
      pos,
      nodeSize: node.nodeSize,
      type: node.type.name,
      level: node.type.name === 'heading' ? Number(node.attrs.level) : undefined,
    })
  })
  return blocks
}

const createFoldButton = ({
  collapsed,
  enabled,
  headingPos,
  locale,
}: {
  collapsed: boolean
  enabled: boolean
  headingPos: number
  locale: SevenEditorLocale
}) =>
  Decoration.widget(
    headingPos + 1,
    (view, getPos) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'seven-heading-fold-button'
      button.contentEditable = 'false'
      button.tabIndex = -1
      button.disabled = !enabled
      button.setAttribute('aria-label', collapsed ? t(locale, 'Expand section') : t(locale, 'Collapse section'))
      button.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
      button.title = collapsed ? t(locale, 'Expand') : t(locale, 'Collapse')

      const chevron = document.createElement('span')
      chevron.className = 'seven-heading-fold-chevron'
      chevron.setAttribute('aria-hidden', 'true')
      button.appendChild(chevron)

      button.addEventListener('mousedown', (event) => {
        event.preventDefault()
        event.stopPropagation()
      })
      button.addEventListener('click', (event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!enabled) return

        const widgetPos = getPos()
        const currentHeadingPos =
          typeof widgetPos === 'number' ? Math.max(0, widgetPos - 1) : headingPos
        const selectionPos = Math.max(
          0,
          Math.min(currentHeadingPos + 1, view.state.doc.content.size),
        )
        try {
          const transaction = view.state.tr
            .setSelection(TextSelection.create(view.state.doc, selectionPos))
            .setMeta(headingFoldPluginKey, { type: 'toggle', pos: currentHeadingPos })
          view.dispatch(transaction)
          view.focus()
        } catch (error) {
          console.warn('[seven-editor] Heading fold toggle failed:', error)
        }
      })

      return button
    },
    {
      key: `seven-heading-fold-${headingPos}-${collapsed ? 'closed' : 'open'}-${
        enabled ? 'enabled' : 'empty'
      }`,
      side: -1,
      stopEvent: () => true,
      ignoreSelection: true,
    },
  )

const buildHeadingFoldDecorations = (
  doc: any,
  collapsed: Set<number>,
  locale: SevenEditorLocale,
): DecorationSet => {
  const blocks = readTopLevelBlocks(doc)
  const blocksByPosition = new Map(blocks.map((block) => [block.pos, block]))
  const sections = getHeadingFoldSections(blocks)
  const decorations: Decoration[] = []

  sections.forEach((section) => {
    const isCollapsed = collapsed.has(section.headingPos)
    decorations.push(
      createFoldButton({
        collapsed: isCollapsed,
        enabled: section.contentPositions.length > 0,
        headingPos: section.headingPos,
        locale,
      }),
    )

    if (!isCollapsed) return

    const headingBlock = blocksByPosition.get(section.headingPos)
    if (headingBlock) {
      decorations.push(
        Decoration.node(headingBlock.pos, headingBlock.pos + headingBlock.nodeSize, {
          class: 'seven-heading-fold-collapsed',
          'data-seven-heading-folded': 'true',
        }),
      )
    }

    section.contentPositions.forEach((contentPos) => {
      const contentBlock = blocksByPosition.get(contentPos)
      if (!contentBlock) return
      decorations.push(
        Decoration.node(contentBlock.pos, contentBlock.pos + contentBlock.nodeSize, {
          class: 'seven-heading-fold-hidden',
          'aria-hidden': 'true',
        }),
      )
    })
  })

  return DecorationSet.create(doc, decorations)
}

const cleanCollapsedPositions = (doc: any, positions: Set<number>): Set<number> => {
  const validHeadingPositions = new Set(
    readTopLevelBlocks(doc)
      .filter((block) => block.type === 'heading')
      .map((block) => block.pos),
  )
  return new Set(Array.from(positions).filter((pos) => validHeadingPositions.has(pos)))
}

export const HeadingFoldExtension = Extension.create({
  name: 'sevenHeadingFold',

  addProseMirrorPlugins() {
    const locale = getSevenEditorLocale(this.editor)
    return [
      new Plugin<HeadingFoldPluginState>({
        key: headingFoldPluginKey,
        state: {
          init: (_, state) => ({
            collapsed: new Set<number>(),
            decorations: buildHeadingFoldDecorations(state.doc, new Set<number>(), locale),
          }),
          apply: (transaction, pluginState, _oldState, newState) => {
            const mappedCollapsed = new Set<number>()
            pluginState.collapsed.forEach((pos) => {
              const mapped = transaction.mapping.mapResult(pos, 1)
              if (!mapped.deleted) mappedCollapsed.add(mapped.pos)
            })

            const meta = transaction.getMeta(headingFoldPluginKey)
            if (meta?.type === 'toggle' && typeof meta.pos === 'number') {
              if (mappedCollapsed.has(meta.pos)) {
                mappedCollapsed.delete(meta.pos)
              } else {
                mappedCollapsed.add(meta.pos)
              }
            }

            const collapsed = cleanCollapsedPositions(newState.doc, mappedCollapsed)
            return {
              collapsed,
              decorations: buildHeadingFoldDecorations(newState.doc, collapsed, locale),
            }
          },
        },
        props: {
          decorations: (state) =>
            headingFoldPluginKey.getState(state)?.decorations || null,
        },
      }),
    ]
  },
})
