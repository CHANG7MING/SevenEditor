import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export type SiteTheme = 'light' | 'dark'

const STORAGE_KEY = 'seven-editor-theme'
const ThemeContext = createContext<{
  theme: SiteTheme
  toggleTheme: () => void
}>({ theme: 'light', toggleTheme: () => undefined })

const initialTheme = (): SiteTheme => {
  if (typeof document === 'undefined') return 'light'
  const current = document.documentElement.dataset.sevenTheme
  if (current === 'light' || current === 'dark') return current
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // localStorage may be unavailable in private contexts
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<SiteTheme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.sevenTheme = theme
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = theme === 'dark' ? '#17130f' : '#f6f1ec'
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // ignore storage failures
    }
  }, [theme])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
