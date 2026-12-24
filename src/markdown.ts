import type { Editor } from '@tiptap/core'

type MarkdownStorage = {
  getMarkdown?: () => string
}

/** Serialize the current document as Markdown (requires the Markdown extension). */
export function getMarkdown(editor: Editor): string {
  const storage = editor.storage as unknown as { markdown?: MarkdownStorage }
  return storage.markdown?.getMarkdown?.() ?? ''
}

/**
 * Replace the document with Markdown.
 * Requires the Markdown extension, which is enabled by default.
 */
export function setMarkdown(editor: Editor, markdown: string): void {
  editor.commands.setContent(markdown)
}
