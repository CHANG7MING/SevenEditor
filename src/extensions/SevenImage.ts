import { ResizableNodeView } from '@tiptap/core'
import { Image } from '@tiptap/extension-image'

const readSize = (element: HTMLElement, attr: 'width' | 'height') => {
  const raw = element.getAttribute(attr) || element.style[attr]
  if (!raw) return null
  const value = Number.parseFloat(raw)
  return Number.isFinite(value) ? value : null
}

/**
 * Image node with resizing handles and a Markdown serializer that keeps the
 * image on its own block. The default tiptap-markdown image serializer does not
 * close the block, so a following heading used to glue onto the same line.
 */
export const SevenImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element) => readSize(element as HTMLElement, 'width'),
        renderHTML: (attributes) =>
          attributes.width ? { width: attributes.width } : {},
      },
      height: {
        default: null,
        parseHTML: (element) => readSize(element as HTMLElement, 'height'),
        renderHTML: (attributes) =>
          attributes.height ? { height: attributes.height } : {},
      },
    }
  },

  addNodeView() {
    return ({ node, editor, getPos }) => {
      const img = document.createElement('img')
      let currentNode = node

      const applyNode = (current: typeof node) => {
        img.src = String(current.attrs.src ?? '')
        img.alt = String(current.attrs.alt ?? '')
        if (current.attrs.title) img.title = String(current.attrs.title)
        else img.removeAttribute('title')
        if (current.attrs.width) img.style.width = `${current.attrs.width}px`
        else img.style.removeProperty('width')
        if (current.attrs.height) img.style.height = `${current.attrs.height}px`
        else img.style.removeProperty('height')
        img.draggable = false
      }

      applyNode(node)

      return new ResizableNodeView({
        element: img,
        node,
        editor,
        getPos,
        onResize: (width, height) => {
          img.style.width = `${width}px`
          img.style.height = `${height}px`
        },
        onCommit: (width, height) => {
          const pos = getPos()
          if (typeof pos !== 'number') return
          editor.view.dispatch(
            editor.state.tr.setNodeMarkup(pos, undefined, {
              ...currentNode.attrs,
              width: Math.round(width),
              height: Math.round(height),
            }),
          )
        },
        onUpdate: (nextNode) => {
          if (nextNode.type !== currentNode.type) return false
          currentNode = nextNode
          applyNode(nextNode)
          return true
        },
        options: {
          directions: ['bottom-left', 'bottom-right', 'top-left', 'top-right'],
          min: { width: 40, height: 24 },
          preserveAspectRatio: true,
          className: {
            container: 'seven-image-resize',
            wrapper: 'seven-image-resize__wrapper',
            handle: 'seven-image-resize__handle',
            resizing: 'is-resizing',
          },
        },
      })
    }
  },

  addStorage() {
    return {
      markdown: {
        serialize(state: any, node: any) {
          const alt = node.attrs.alt ?? ''
          const title = node.attrs.title ? ` "${node.attrs.title}"` : ''
          state.write(`![${state.esc(alt)}](${node.attrs.src}${title})`)
          state.closeBlock(node)
        },
        parse: {},
      },
    }
  },
})
