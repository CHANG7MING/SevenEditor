import type { Editor } from '@tiptap/core'
import { openInputDialog } from '../menu/InputDialog'

export async function editSelectedLink(editor: Editor): Promise<void> {
  const previous = editor.getAttributes('link').href as string | undefined
  const href = await openInputDialog({
    title: previous ? 'Edit link' : 'Insert link',
    label: 'URL (leave empty to remove the link)',
    initialValue: previous ?? '',
    placeholder: 'https://example.com',
  })
  if (href === null) return
  const chain = editor.chain().focus().extendMarkRange('link')
  if (href) chain.setLink({ href }).run()
  else chain.unsetLink().run()
}

export async function insertImageFromDialog(
  editor: Editor,
  picker?: () => Promise<string | null> | string | null,
): Promise<void> {
  const url = await (picker
    ? picker()
    : openInputDialog({
        title: 'Insert image',
        label: 'Image URL',
        placeholder: 'https://example.com/image.png',
        validate: (value) => (value ? null : 'Enter an image URL'),
      }))
  const src = url?.trim()
  if (!src) return
  editor.chain().focus().setImage({ src }).run()
}
