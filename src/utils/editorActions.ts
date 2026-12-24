import type { Editor } from '@tiptap/core'
import { openInputDialog } from '../menu/InputDialog'
import { uploadImageFile } from './imageUpload'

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

export function pickImageFile(accept = 'image/*'): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.style.position = 'fixed'
    input.style.opacity = '0'
    input.style.pointerEvents = 'none'
    document.body.appendChild(input)
    const cleanup = (file: File | null) => {
      input.remove()
      resolve(file)
    }
    input.addEventListener('change', () => cleanup(input.files?.[0] ?? null), { once: true })
    input.addEventListener('cancel', () => cleanup(null), { once: true })
    input.click()
  })
}

export async function insertImageFile(editor: Editor, accept = 'image/*'): Promise<void> {
  const file = await pickImageFile(accept)
  if (!file) return
  const storage = (editor.storage as unknown as {
    sevenImageUpload?: { upload?: (file: File) => Promise<string> | string }
  }).sevenImageUpload
  const src = await uploadImageFile(file, storage?.upload)
  if (!src) return
  editor.chain().focus().insertContent({ type: 'image', attrs: { src, alt: file.name } }).run()
}
