import type { SlashMenuItem, SlashMenuOptions } from './types'

const icon = (body: string) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`

const icons = {
  paragraph: icon('<path d="M5 6h14M5 12h14M5 18h9"/>'),
  heading1: icon('<path d="M4 5v14M14 5v14M4 12h10"/><path d="M19 19V9l-2.5 1.5"/>'),
  heading2: icon('<path d="M4 5v14M14 5v14M4 12h10"/><path d="M17 10a3 3 0 1 1 5 2l-5 7h5"/>'),
  heading3: icon('<path d="M4 5v14M14 5v14M4 12h10"/><path d="M17 9h5l-3 4a3 3 0 1 1-2 5"/>'),
  bulletList: icon(
    '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  ),
  orderedList: icon(
    '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 4h1v5M4 9h2M4 14h2l-2 4h2"/>',
  ),
  taskList: icon(
    '<rect x="3" y="4" width="6" height="6" rx="1.5"/><path d="M4.5 7l1.5 1.5L8 6"/><path d="M12 7h8"/><rect x="3" y="14" width="6" height="6" rx="1.5"/><path d="M12 17h8"/>',
  ),
  quote: icon('<path d="M6 7h4v4c0 3-2 5-4 6M14 7h4v4c0 3-2 5-4 6"/>'),
  codeBlock: icon('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>'),
  table: icon(
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>',
  ),
  divider: icon('<path d="M4 12h16"/>'),
  image: icon(
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="M21 16l-5-5-8 8"/>',
  ),
}

export function createDefaultSlashItems(options: SlashMenuOptions = {}): SlashMenuItem[] {
  const requestImageUrl =
    options.requestImageUrl ??
    (() => {
      if (typeof window === 'undefined') return null
      return window.prompt('Image URL')
    })

  return [
    {
      id: 'paragraph',
      title: 'Text',
      description: 'Just start writing with plain text',
      keywords: ['paragraph', 'p', 'text', 'plain'],
      icon: icons.paragraph,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setParagraph().run()
      },
    },
    {
      id: 'heading1',
      title: 'Heading 1',
      description: 'Big section heading',
      keywords: ['h1', 'title', 'heading'],
      icon: icons.heading1,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run()
      },
    },
    {
      id: 'heading2',
      title: 'Heading 2',
      description: 'Medium section heading',
      keywords: ['h2', 'subtitle', 'heading'],
      icon: icons.heading2,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run()
      },
    },
    {
      id: 'heading3',
      title: 'Heading 3',
      description: 'Small section heading',
      keywords: ['h3', 'heading'],
      icon: icons.heading3,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run()
      },
    },
    {
      id: 'bulletList',
      title: 'Bullet List',
      description: 'Create a simple bulleted list',
      keywords: ['ul', 'list', 'unordered'],
      icon: icons.bulletList,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run()
      },
    },
    {
      id: 'orderedList',
      title: 'Numbered List',
      description: 'Create a list with numbering',
      keywords: ['ol', 'list', 'ordered', 'number'],
      icon: icons.orderedList,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run()
      },
    },
    {
      id: 'taskList',
      title: 'Task List',
      description: 'Track tasks with a to-do list',
      keywords: ['todo', 'checkbox', 'checklist', 'task'],
      icon: icons.taskList,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleTaskList().run()
      },
    },
    {
      id: 'blockquote',
      title: 'Quote',
      description: 'Capture a quote',
      keywords: ['blockquote', 'citation'],
      icon: icons.quote,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBlockquote().run()
      },
    },
    {
      id: 'codeBlock',
      title: 'Code Block',
      description: 'Capture a code snippet',
      keywords: ['pre', 'code', 'snippet'],
      icon: icons.codeBlock,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
      },
    },
    {
      id: 'table',
      title: 'Table',
      description: 'Insert a 3 x 3 table',
      keywords: ['grid', 'rows', 'columns'],
      icon: icons.table,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run()
      },
    },
    {
      id: 'divider',
      title: 'Divider',
      description: 'Visually divide the document',
      keywords: ['hr', 'horizontal rule', 'separator', 'line'],
      icon: icons.divider,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHorizontalRule().run()
      },
    },
    {
      id: 'image',
      title: 'Image',
      description: 'Embed an image by URL',
      keywords: ['img', 'picture', 'photo', 'media'],
      icon: icons.image,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).run()
        Promise.resolve(requestImageUrl())
          .then((url) => {
            const src = url?.trim()
            if (!src) return
            editor.chain().focus().setImage({ src }).run()
          })
          .catch((error) => {
            console.warn('[seven-editor] Failed to insert image:', error)
          })
      },
    },
  ]
}
