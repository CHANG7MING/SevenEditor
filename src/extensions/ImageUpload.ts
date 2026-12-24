import { Extension } from '@tiptap/core'
import { Plugin, TextSelection } from '@tiptap/pm/state'
import { uploadImageFile, type ImageUploader } from '../utils/imageUpload'

export interface ImageUploadOptions {
  upload?: ImageUploader
}

const imageFilesFrom = (data: DataTransfer | null) =>
  Array.from(data?.files ?? []).filter((file) => file.type.startsWith('image/'))

const insertImageNodes = async (
  editor: any,
  files: File[],
  uploader: ImageUploader | undefined,
  position?: number,
) => {
  for (const file of files) {
    let src = ''
    try {
      src = await uploadImageFile(file, uploader)
    } catch (error) {
      console.warn('[seven-editor] Image upload failed:', error)
      continue
    }
    if (!src || editor.isDestroyed) continue

    const chain = editor.chain().focus()
    if (typeof position === 'number') {
      const doc = editor.state.doc
      const resolved = doc.resolve(Math.min(Math.max(position, 0), doc.content.size))
      chain.setTextSelection(TextSelection.near(resolved).from)
    }
    chain.insertContent({ type: 'image', attrs: { src, alt: file.name } }).run()
  }
}

/**
 * Handles image files pasted or dropped into the editor. The default uploader
 * reads the file as a data URL; pass `imageUpload` to send files to your own host.
 */
export const ImageUpload = Extension.create<ImageUploadOptions>({
  name: 'sevenImageUpload',

  addOptions() {
    return {}
  },

  addStorage() {
    return { upload: this.options.upload }
  },

  addProseMirrorPlugins() {
    const editor = this.editor
    const uploader = this.options.upload

    return [
      new Plugin({
        props: {
          handlePaste: (_view, event) => {
            const files = imageFilesFrom(event.clipboardData)
            if (files.length === 0) return false
            event.preventDefault()
            void insertImageNodes(editor, files, uploader)
            return true
          },
          handleDrop: (view, event, _slice, moved) => {
            if (moved) return false
            const files = imageFilesFrom(event.dataTransfer)
            if (files.length === 0) return false
            event.preventDefault()
            const position = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
            void insertImageNodes(editor, files, uploader, position)
            return true
          },
        },
      }),
    ]
  },
})
