import { Moon, Sun, createElement } from 'lucide'

export type SiteTheme = 'light' | 'dark'

const STORAGE_KEY = 'seven-editor-theme'

const preferredTheme = (): SiteTheme => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // localStorage may be unavailable in private contexts
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const renderToggleIcon = (button: HTMLElement, theme: SiteTheme) => {
  button.replaceChildren(
    createElement(theme === 'dark' ? Sun : Moon, { width: 18, height: 18 }),
  )
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  button.setAttribute('aria-label', label)
  button.title = label
}

export function applyTheme(theme: SiteTheme) {
  document.documentElement.dataset.sevenTheme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // ignore storage failures
  }
  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((button) => {
    renderToggleIcon(button, theme)
  })
}

export function setupTheme(onChange?: (theme: SiteTheme) => void) {
  let theme = preferredTheme()
  const set = (next: SiteTheme) => {
    theme = next
    applyTheme(theme)
    onChange?.(theme)
  }

  applyTheme(theme)
  onChange?.(theme)

  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => set(theme === 'dark' ? 'light' : 'dark'))
  })
}
