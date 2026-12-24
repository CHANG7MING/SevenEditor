export type ImageUploader = (file: File) => Promise<string> | string

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error ?? new Error('Unable to read image file'))
    reader.readAsDataURL(file)
  })
}

export async function uploadImageFile(file: File, uploader?: ImageUploader): Promise<string> {
  return uploader ? await uploader(file) : await readFileAsDataUrl(file)
}
