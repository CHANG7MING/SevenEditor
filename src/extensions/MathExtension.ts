import { Node, mergeAttributes, nodeInputRule, InputRule, nodePasteRule } from '@tiptap/core'
import katex from 'katex'
import { getSevenEditorLocale } from './SevenLocale'
import { t } from '../i18n'
import {
  extractLatexFromMathElement,
  looksLikeValidLatex,
  normalizeLatexCandidate,
  normalizeMathHtmlString,
} from '../utils/normalizeMathHtml'

type MathExtensionConfig = {
  scope?: string
  enableEditModal?: boolean
}

const normalizeLatexSource = (raw?: string | null) => {
  if (!raw) return ''
  const text = String(raw).trim()

  if (/^\$\$[\s\S]*\$\$$/.test(text)) {
    return normalizeLatexCandidate(text.slice(2, -2))
  }

  if (/^\$[\s\S]*\$$/.test(text)) {
    return normalizeLatexCandidate(text.slice(1, -1))
  }

  return normalizeLatexCandidate(text)
}

const resolveLatexSourceFromElement = (element: HTMLElement) => {
  const normalized = normalizeMathHtmlString(element.outerHTML)
  if (normalized && normalized !== element.outerHTML) {
    const doc = new DOMParser().parseFromString(normalized, 'text/html')
    const normalizedElement = doc.body.firstElementChild as HTMLElement | null
    if (normalizedElement) {
      const recovered = String(normalizedElement.getAttribute('data-katex') || '').trim()
      const normalizedRecovered = normalizeLatexSource(recovered)
      if (looksLikeValidLatex(normalizedRecovered)) return normalizedRecovered
    }
  }

  const extracted = extractLatexFromMathElement(element)
  if (extracted) {
    return normalizeLatexSource(extracted)
  }

  const textContent = String(element.textContent || '').trim()
  const dataKatex = String(element.getAttribute('data-katex') || '').trim()

  // 优先相信节点正文里的 $...$ / $$...$$，因为后端回传时 data-katex 可能被污染，
  // 但标签正文往往仍保留了完整公式源码。
  if (/^\$\$[\s\S]*\$\$$/.test(textContent) || /^\$[\s\S]*\$$/.test(textContent)) {
    const normalizedTextContent = normalizeLatexSource(textContent)
    return looksLikeValidLatex(normalizedTextContent) ? normalizedTextContent : ''
  }

  const normalizedDataKatex = normalizeLatexSource(dataKatex)
  return looksLikeValidLatex(normalizedDataKatex) ? normalizedDataKatex : ''
}

const syncMathDomAttributes = (
  dom: HTMLElement,
  node: any,
  type: 'math-inline' | 'math-block',
  scope?: string
) => {
  dom.classList.add(type)
  dom.setAttribute('data-type', type)
  dom.setAttribute('data-katex', node.attrs.text || '')
  if (type === 'math-inline') {
    dom.setAttribute(
      'data-display-mode',
      node.attrs.displayMode ? 'true' : 'false'
    )
  }
  if (scope) {
    dom.setAttribute('data-math-scope', scope)
  } else {
    dom.removeAttribute('data-math-scope')
  }
}

const createMathInline = ({
  scope,
  enableEditModal = true,
}: MathExtensionConfig = {}) =>
  Node.create({
  name: 'mathInline',
  group: 'inline',
  inline: true,
  atom: true,
  // 阅读页不提供公式编辑，单击不单独选中公式；拖选文本时公式仍作为整体包含在选区内
  selectable: enableEditModal,

  addOptions() {
    return {
      markdown: {
        serialize(state: any, node: any) {
          state.write('$')
          state.text(node.attrs.text, false)
          state.write('$')
        },
        parse: {
          math_inline: {
            getAttrs: (token: any) => ({
              text: token.content,
            }),
          },
        },
      },
    }
  },


  addAttributes() {
    return {
      text: {
        default: '',
        parseHTML: element => resolveLatexSourceFromElement(element as HTMLElement),
        renderHTML: attributes => ({
            'data-katex': attributes.text
        })
      },
      displayMode: {
        default: false,
        parseHTML: element => element.getAttribute('data-display-mode') === 'true',
        renderHTML: attributes => ({
            'data-display-mode': attributes.displayMode
        })
      }
    }
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-type="math-inline"]',
      },
      {
        tag: 'span.math-inline[data-katex]',
      }
    ]
  },

  renderText({ node }) {
    return `$${normalizeLatexSource(node.attrs.text)}$`
  },

  renderHTML({ HTMLAttributes }) {
    const text = HTMLAttributes['data-katex'] || ''
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'math-inline',
        class: 'math-inline',
        'data-latex-source': text,
      }),
    ]
  },

  addNodeView() {
    return ({ node, getPos, editor }) => {
      const locale = getSevenEditorLocale(editor)
      const dom = document.createElement('span')
      dom.style.cursor = enableEditModal ? 'pointer' : 'default'
      // Ensure inline-block for correct highlighting
      dom.style.display = 'inline-block'
      dom.contentEditable = 'false' // Ensure atom node behavior for selection
      // 公式选中后不允许整块拖动
      dom.addEventListener('dragstart', (event) => event.preventDefault())

      const render = () => {
        const content = node.attrs.text || ''
        syncMathDomAttributes(dom, node, 'math-inline', scope)
        dom.innerHTML = ''
        
        // Render math preview
        const preview = document.createElement('span')
        try {
          katex.render(content, preview, {
            throwOnError: false,
            displayMode: false,
            strict: false
          })
        } catch (e) {
          preview.textContent = `$${content}$`
        }
        dom.appendChild(preview)
      }

      render()

      dom.addEventListener('dblclick', (e) => {
        if (!enableEditModal) return

        e.preventDefault()
        e.stopPropagation()

        // Remove existing modal if any
        const existingModal = document.querySelector('.math-editor-modal')
        if (existingModal) {
            existingModal.remove()
        }

        // Create modal overlay
        const overlay = document.createElement('div')
        overlay.className = 'math-editor-modal fixed inset-0 z-[9999] flex items-center justify-center bg-black/50'
        overlay.style.position = 'fixed'
        overlay.style.top = '0'
        overlay.style.left = '0'
        overlay.style.width = '100vw'
        overlay.style.height = '100vh'
        overlay.style.zIndex = '9999'
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'
        overlay.style.display = 'flex'
        overlay.style.alignItems = 'center'
        overlay.style.justifyContent = 'center'

        // Create modal content
        const modal = document.createElement('div')
        modal.className = 'bg-white rounded-lg shadow-xl p-4 w-[500px] max-w-[90vw]'
        modal.style.backgroundColor = 'white'
        modal.style.borderRadius = '8px'
        modal.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        modal.style.padding = '20px'
        modal.style.width = '500px'
        modal.style.maxWidth = '90vw'
        modal.style.display = 'flex'
        modal.style.flexDirection = 'column'
        modal.style.gap = '12px'

        // Header
        const header = document.createElement('div')
        header.className = 'flex justify-between items-center mb-2'
        header.style.display = 'flex'
        header.style.justifyContent = 'space-between'
        header.style.alignItems = 'center'
        header.style.marginBottom = '8px'
        
        const title = document.createElement('h3')
        title.textContent = t(locale, 'Edit inline math')
        title.className = 'text-lg font-semibold'
        title.style.fontSize = '18px'
        title.style.fontWeight = '600'
        title.style.margin = '0'
        
        const closeBtn = document.createElement('button')
        closeBtn.innerHTML = '&times;'
        closeBtn.className = 'text-gray-500 hover:text-gray-700 text-xl'
        closeBtn.style.fontSize = '24px'
        closeBtn.style.color = '#6b7280'
        closeBtn.style.background = 'none'
        closeBtn.style.border = 'none'
        closeBtn.style.cursor = 'pointer'
        closeBtn.onclick = () => overlay.remove()

        header.appendChild(title)
        header.appendChild(closeBtn)

        // Textarea
        const textarea = document.createElement('textarea')
        textarea.value = node.attrs.text
        textarea.className = 'w-full h-32 p-2 border rounded font-mono text-sm'
        textarea.style.width = '100%'
        textarea.style.height = '120px'
        textarea.style.padding = '8px'
        textarea.style.border = '1px solid #e5e7eb'
        textarea.style.borderRadius = '4px'
        textarea.style.fontFamily = 'monospace'
        textarea.style.fontSize = '14px'
        textarea.style.resize = 'vertical'
        textarea.style.outline = 'none'
        textarea.style.marginBottom = '12px'
        
        // Focus styles
        textarea.onfocus = () => {
            textarea.style.borderColor = '#3b82f6'
            textarea.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)'
        }
        textarea.onblur = () => {
            textarea.style.borderColor = '#e5e7eb'
            textarea.style.boxShadow = 'none'
        }

        // Preview Area
        const previewLabel = document.createElement('div')
        previewLabel.textContent = t(locale, 'Preview: ')
        previewLabel.className = 'text-sm text-gray-500 mb-1'
        previewLabel.style.fontSize = '12px'
        previewLabel.style.color = '#6b7280'
        previewLabel.style.marginBottom = '4px'

        const preview = document.createElement('div')
        preview.className = 'p-4 bg-gray-50 rounded min-h-[60px] flex items-center justify-center'
        preview.style.padding = '16px'
        preview.style.backgroundColor = '#f9fafb'
        preview.style.borderRadius = '4px'
        preview.style.minHeight = '60px'
        preview.style.display = 'flex'
        preview.style.alignItems = 'center'
        preview.style.justifyContent = 'center'
        preview.style.border = '1px solid #f3f4f6'

        const updatePreview = () => {
            preview.innerHTML = ''
            try {
                katex.render(textarea.value, preview, {
                    throwOnError: false,
                    displayMode: false,
                    strict: false
                })
            } catch (e) {
                preview.textContent = t(locale, 'Invalid LaTeX')
                preview.style.color = 'red'
            }
        }
        
        textarea.oninput = updatePreview
        updatePreview() // Initial render

        // Buttons
        const buttonGroup = document.createElement('div')
        buttonGroup.className = 'flex justify-end gap-2 mt-4'
        buttonGroup.style.display = 'flex'
        buttonGroup.style.justifyContent = 'flex-end'
        buttonGroup.style.gap = '8px'
        buttonGroup.style.marginTop = '16px'

        const cancelBtn = document.createElement('button')
        cancelBtn.textContent = t(locale, 'Cancel')
        cancelBtn.className = 'px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200'
        cancelBtn.style.padding = '8px 16px'
        cancelBtn.style.fontSize = '14px'
        cancelBtn.style.color = '#374151'
        cancelBtn.style.backgroundColor = '#f3f4f6'
        cancelBtn.style.border = 'none'
        cancelBtn.style.borderRadius = '4px'
        cancelBtn.style.cursor = 'pointer'
        cancelBtn.onclick = () => overlay.remove()

        const saveBtn = document.createElement('button')
        saveBtn.textContent = t(locale, 'Save')
        saveBtn.className = 'px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700'
        saveBtn.style.padding = '8px 16px'
        saveBtn.style.fontSize = '14px'
        saveBtn.style.color = 'white'
        saveBtn.style.backgroundColor = '#2563eb'
        saveBtn.style.border = 'none'
        saveBtn.style.borderRadius = '4px'
        saveBtn.style.cursor = 'pointer'
        
        const save = () => {
            if (textarea.value !== node.attrs.text) {
                if (typeof getPos === 'function') {
                    editor.view.dispatch(
                        editor.state.tr.setNodeAttribute(getPos() as any, 'text', textarea.value)
                    )
                }
            }
            overlay.remove()
        }
        saveBtn.onclick = save

        buttonGroup.appendChild(cancelBtn)
        buttonGroup.appendChild(saveBtn)

        modal.appendChild(header)
        modal.appendChild(textarea)
        modal.appendChild(previewLabel)
        modal.appendChild(preview)
        modal.appendChild(buttonGroup)
        overlay.appendChild(modal)
        document.body.appendChild(overlay)
        
        textarea.focus()

        // Close on Escape
        const handleKeydown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                overlay.remove()
                document.removeEventListener('keydown', handleKeydown)
            }
        }
        document.addEventListener('keydown', handleKeydown)
        
        // Remove listener when overlay is removed
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.removedNodes.forEach((removedNode) => {
                    if (removedNode === overlay) {
                        document.removeEventListener('keydown', handleKeydown)
                        observer.disconnect()
                    }
                })
            })
        })
        observer.observe(document.body, { childList: true })
      })

      return {
        dom,
        update: (updatedNode) => {
          if (updatedNode.type !== node.type) return false
          node = updatedNode
          render()
          return true
        }
      }
    }
  },

  addInputRules() {
    return [
      new InputRule({
        // Match inline math: $...$ but NOT $$...$$
        // We capture context to ensure we don't match inside block math
        find: /(?:^|[^$])(\$([^\$\n]+?)\$)(?:[^$]|$)/,
        handler: ({ state, range, match }) => {
          const { tr } = state
          // match[0] is the full text including context
          // match[1] is $content$
          // match[2] is content
          
          // We need to find where match[1] starts in match[0]
          const fullMatch = match[0]
          const mathContent = match[1]
          const startOffset = fullMatch.indexOf(mathContent)
          
          if (startOffset === -1) return
          
          const start = range.from + startOffset
          const end = start + mathContent.length
          
          tr.replaceWith(start, end, this.type.create({ text: match[2] }))
        }
      }),
      nodeInputRule({
        find: /\\\((.+?)\\\)/,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
    ]
  },

  addPasteRules() {
    return [
      nodePasteRule({
        find: /(?<!\$)\$([^\$\n]+?)\$(?!\$)/g,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
      nodePasteRule({
        find: /\\\((.+?)\\\)/g,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
    ]
  }
})

const createMathBlock = ({
  scope,
  enableEditModal = true,
}: MathExtensionConfig = {}) =>
  Node.create({
  name: 'mathBlock',
  group: 'block',
  atom: true,
  // 阅读页不提供公式编辑，单击不单独选中公式；拖选文本时公式仍作为整体包含在选区内
  selectable: enableEditModal,

  addOptions() {
    return {
      markdown: {
        serialize(state: any, node: any) {
          state.write('$$')
          state.ensureNewLine()
          state.text(node.attrs.text, false)
          state.ensureNewLine()
          state.write('$$')
          state.closeBlock(node)
        },
        parse: {
          math_block: {
            getAttrs: (token: any) => ({
              text: token.content,
            }),
          },
        },
      },
    }
  },

  addAttributes() {
    return {
      text: {
        default: '',
        parseHTML: element => resolveLatexSourceFromElement(element as HTMLElement),
        renderHTML: attributes => ({
            'data-katex': attributes.text
        })
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="math-block"]',
      },
      {
        tag: 'div.math-block[data-katex]',
      }
    ]
  },

  renderText({ node }) {
    return `$$${normalizeLatexSource(node.attrs.text)}$$`
  },

  renderHTML({ HTMLAttributes }) {
    const text = HTMLAttributes['data-katex'] || ''
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'math-block',
        class: 'math-block',
        'data-latex-source': text,
      }),
    ]
  },

  addNodeView() {
    return ({ node, getPos, editor }) => {
      const locale = getSevenEditorLocale(editor)
      const dom = document.createElement('div')
      dom.style.textAlign = 'center'
      dom.style.cursor = enableEditModal ? 'pointer' : 'default'
      // Ensure block display for correct highlighting
      dom.style.display = 'block'
      dom.style.width = '100%'
      dom.contentEditable = 'false' // Ensure atom node behavior for selection
      // 公式选中后不允许整块拖动
      dom.addEventListener('dragstart', (event) => event.preventDefault())

      const render = () => {
        const content = node.attrs.text || ''
        syncMathDomAttributes(dom, node, 'math-block', scope)
        dom.innerHTML = ''
        
        const preview = document.createElement('div')
        // Allow clicks to pass through to the parent for selection
        
        try {
          katex.render(content, preview, {
            throwOnError: false,
            displayMode: true,
            strict: false
          })
        } catch (e) {
          preview.textContent = `$$${content}$$`
        }
        dom.appendChild(preview)
      }

      render()

      dom.addEventListener('dblclick', (e) => {
        if (!enableEditModal) return

        // Prevent default click behavior
        e.preventDefault()
        e.stopPropagation()

        // Remove existing modal if any
        const existingModal = document.querySelector('.math-editor-modal')
        if (existingModal) {
            existingModal.remove()
        }

        // Create modal overlay
        const overlay = document.createElement('div')
        overlay.className = 'math-editor-modal fixed inset-0 z-[9999] flex items-center justify-center bg-black/50'
        overlay.style.position = 'fixed'
        overlay.style.top = '0'
        overlay.style.left = '0'
        overlay.style.width = '100vw'
        overlay.style.height = '100vh'
        overlay.style.zIndex = '9999'
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'
        overlay.style.display = 'flex'
        overlay.style.alignItems = 'center'
        overlay.style.justifyContent = 'center'

        // Create modal content
        const modal = document.createElement('div')
        modal.className = 'bg-white rounded-lg shadow-xl p-4 w-[500px] max-w-[90vw]'
        modal.style.backgroundColor = 'white'
        modal.style.borderRadius = '8px'
        modal.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        modal.style.padding = '20px'
        modal.style.width = '500px'
        modal.style.maxWidth = '90vw'
        modal.style.display = 'flex'
        modal.style.flexDirection = 'column'
        modal.style.gap = '12px'

        // Header
        const header = document.createElement('div')
        header.className = 'flex justify-between items-center mb-2'
        header.style.display = 'flex'
        header.style.justifyContent = 'space-between'
        header.style.alignItems = 'center'
        header.style.marginBottom = '8px'
        
        const title = document.createElement('h3')
        title.textContent = t(locale, 'Edit math')
        title.className = 'text-lg font-semibold'
        title.style.fontSize = '18px'
        title.style.fontWeight = '600'
        title.style.margin = '0'
        
        const closeBtn = document.createElement('button')
        closeBtn.innerHTML = '&times;'
        closeBtn.className = 'text-gray-500 hover:text-gray-700 text-xl'
        closeBtn.style.fontSize = '24px'
        closeBtn.style.color = '#6b7280'
        closeBtn.style.background = 'none'
        closeBtn.style.border = 'none'
        closeBtn.style.cursor = 'pointer'
        closeBtn.onclick = () => overlay.remove()

        header.appendChild(title)
        header.appendChild(closeBtn)

        // Textarea
        const textarea = document.createElement('textarea')
        textarea.value = node.attrs.text
        textarea.className = 'w-full h-32 p-2 border rounded font-mono text-sm'
        textarea.style.width = '100%'
        textarea.style.height = '120px'
        textarea.style.padding = '8px'
        textarea.style.border = '1px solid #e5e7eb'
        textarea.style.borderRadius = '4px'
        textarea.style.fontFamily = 'monospace'
        textarea.style.fontSize = '14px'
        textarea.style.resize = 'vertical'
        textarea.style.outline = 'none'
        textarea.style.marginBottom = '12px'
        
        // Focus styles
        textarea.onfocus = () => {
            textarea.style.borderColor = '#3b82f6'
            textarea.style.boxShadow = '0 0 0 2px rgba(59, 130, 246, 0.2)'
        }
        textarea.onblur = () => {
            textarea.style.borderColor = '#e5e7eb'
            textarea.style.boxShadow = 'none'
        }

        // Preview Area
        const previewLabel = document.createElement('div')
        previewLabel.textContent = t(locale, 'Preview: ')
        previewLabel.className = 'text-sm text-gray-500 mb-1'
        previewLabel.style.fontSize = '12px'
        previewLabel.style.color = '#6b7280'
        previewLabel.style.marginBottom = '4px'

        const preview = document.createElement('div')
        preview.className = 'p-4 bg-gray-50 rounded min-h-[60px] flex items-center justify-center'
        preview.style.padding = '16px'
        preview.style.backgroundColor = '#f9fafb'
        preview.style.borderRadius = '4px'
        preview.style.minHeight = '60px'
        preview.style.display = 'flex'
        preview.style.alignItems = 'center'
        preview.style.justifyContent = 'center'
        preview.style.border = '1px solid #f3f4f6'

        const updatePreview = () => {
            preview.innerHTML = ''
            try {
                katex.render(textarea.value, preview, {
                    throwOnError: false,
                    displayMode: true,
                    strict: false
                })
            } catch (e) {
                preview.textContent = t(locale, 'Invalid LaTeX')
                preview.style.color = 'red'
            }
        }
        
        textarea.oninput = updatePreview
        updatePreview() // Initial render

        // Buttons
        const buttonGroup = document.createElement('div')
        buttonGroup.className = 'flex justify-end gap-2 mt-4'
        buttonGroup.style.display = 'flex'
        buttonGroup.style.justifyContent = 'flex-end'
        buttonGroup.style.gap = '8px'
        buttonGroup.style.marginTop = '16px'

        const cancelBtn = document.createElement('button')
        cancelBtn.textContent = t(locale, 'Cancel')
        cancelBtn.className = 'px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200'
        cancelBtn.style.padding = '8px 16px'
        cancelBtn.style.fontSize = '14px'
        cancelBtn.style.color = '#374151'
        cancelBtn.style.backgroundColor = '#f3f4f6'
        cancelBtn.style.border = 'none'
        cancelBtn.style.borderRadius = '4px'
        cancelBtn.style.cursor = 'pointer'
        cancelBtn.onclick = () => overlay.remove()

        const saveBtn = document.createElement('button')
        saveBtn.textContent = t(locale, 'Save')
        saveBtn.className = 'px-4 py-2 text-sm text-white bg-blue-600 rounded hover:bg-blue-700'
        saveBtn.style.padding = '8px 16px'
        saveBtn.style.fontSize = '14px'
        saveBtn.style.color = 'white'
        saveBtn.style.backgroundColor = '#2563eb'
        saveBtn.style.border = 'none'
        saveBtn.style.borderRadius = '4px'
        saveBtn.style.cursor = 'pointer'
        
        const save = () => {
            if (textarea.value !== node.attrs.text) {
                if (typeof getPos === 'function') {
                    editor.view.dispatch(
                        editor.state.tr.setNodeAttribute(getPos() as any, 'text', textarea.value)
                    )
                }
            }
            overlay.remove()
        }
        saveBtn.onclick = save

        buttonGroup.appendChild(cancelBtn)
        buttonGroup.appendChild(saveBtn)

        modal.appendChild(header)
        modal.appendChild(textarea)
        modal.appendChild(previewLabel)
        modal.appendChild(preview)
        modal.appendChild(buttonGroup)
        overlay.appendChild(modal)
        document.body.appendChild(overlay)
        
        textarea.focus()

        // Close on Escape
        const handleKeydown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                overlay.remove()
                document.removeEventListener('keydown', handleKeydown)
            }
        }
        document.addEventListener('keydown', handleKeydown)
        
        // Remove listener when overlay is removed
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.removedNodes.forEach((removedNode) => {
                    if (removedNode === overlay) {
                        document.removeEventListener('keydown', handleKeydown)
                        observer.disconnect()
                    }
                })
            })
        })
        observer.observe(document.body, { childList: true })
      })

      return {
        dom,
        update: (updatedNode) => {
          if (updatedNode.type !== node.type) return false
          node = updatedNode
          if (!dom.querySelector('textarea')) {
            render()
          }
          return true
        }
      }
    }
  },

  addInputRules() {
    return [
      nodeInputRule({
        find: /(?:^|\s)\$\$([\s\S]+?)\$\$/,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
      nodeInputRule({
        find: /\\\[(.+?)\\\]/,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
      // Handle block creation for empty blocks
      new InputRule({
        find: /^\$\$\s$/,
        handler: ({ state, range }) => {
          const { tr } = state
          tr.replaceWith(range.from, range.to, this.type.create({ text: '' }))
        }
      }),
    ]
  },

  addPasteRules() {
    return [
      nodePasteRule({
        find: /\$\$([\s\S]+?)\$\$/g,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
      nodePasteRule({
        find: /\\\[(.+?)\\\]/g,
        type: this.type,
        getAttributes: (match) => {
          return {
            text: match[1],
          }
        },
      }),
    ]
  }
})

export const ContentMathInline = createMathInline({
  scope: 'content-editor',
  enableEditModal: true,
})

export const ContentMathBlock = createMathBlock({
  scope: 'content-editor',
  enableEditModal: true,
})

export const ImmersiveMathInline = createMathInline({
  scope: 'immersive-editor',
  enableEditModal: false,
})

export const ImmersiveMathBlock = createMathBlock({
  scope: 'immersive-editor',
  enableEditModal: false,
})

export const MathInline = ContentMathInline
export const MathBlock = ContentMathBlock
