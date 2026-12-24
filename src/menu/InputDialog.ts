export interface InputDialogOptions {
  title: string
  label?: string
  initialValue?: string
  placeholder?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Return an error message to keep the dialog open, or null when valid. */
  validate?: (value: string) => string | null
}

/**
 * Replace the browser's native prompt with a small accessible dialog.
 * Resolves to the trimmed value or null when cancelled.
 */
export function openInputDialog(options: InputDialogOptions): Promise<string | null> {
  return new Promise((resolve) => {
    const overlay = document.createElement('div')
    overlay.className = 'seven-input-dialog'

    const panel = document.createElement('form')
    panel.className = 'seven-input-dialog__panel'
    panel.setAttribute('role', 'dialog')
    panel.setAttribute('aria-modal', 'true')

    const title = document.createElement('h3')
    title.className = 'seven-input-dialog__title'
    title.textContent = options.title

    const label = document.createElement('label')
    label.className = 'seven-input-dialog__label'
    label.textContent = options.label ?? ''

    const input = document.createElement('input')
    input.type = 'text'
    input.className = 'seven-input-dialog__input'
    input.value = options.initialValue ?? ''
    input.placeholder = options.placeholder ?? ''
    input.autocomplete = 'off'
    input.spellcheck = false
    label.appendChild(input)

    const error = document.createElement('p')
    error.className = 'seven-input-dialog__error'
    error.hidden = true

    const actions = document.createElement('div')
    actions.className = 'seven-input-dialog__actions'

    const cancel = document.createElement('button')
    cancel.type = 'button'
    cancel.className = 'seven-input-dialog__button'
    cancel.textContent = options.cancelLabel ?? 'Cancel'

    const confirm = document.createElement('button')
    confirm.type = 'submit'
    confirm.className = 'seven-input-dialog__button seven-input-dialog__button--primary'
    confirm.textContent = options.confirmLabel ?? 'Apply'

    actions.appendChild(cancel)
    actions.appendChild(confirm)
    panel.appendChild(title)
    if (options.label) panel.appendChild(label)
    else panel.appendChild(input)
    panel.appendChild(error)
    panel.appendChild(actions)
    overlay.appendChild(panel)

    const close = (value: string | null) => {
      document.removeEventListener('keydown', handleKeyDown, true)
      overlay.remove()
      resolve(value)
    }

    const submit = () => {
      const value = input.value.trim()
      const message = options.validate?.(value) ?? null
      if (message) {
        error.textContent = message
        error.hidden = false
        input.focus()
        return
      }
      close(value)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close(null)
      }
    }

    panel.addEventListener('submit', (event) => {
      event.preventDefault()
      submit()
    })
    cancel.addEventListener('click', () => close(null))
    overlay.addEventListener('mousedown', (event) => {
      if (event.target === overlay) close(null)
    })
    document.addEventListener('keydown', handleKeyDown, true)

    document.body.appendChild(overlay)
    input.focus()
    input.select()
  })
}
