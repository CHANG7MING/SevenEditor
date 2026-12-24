import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme'
import { getCopy, type Lang } from '../i18n'

interface ThemeToggleProps {
  lang: Lang
  className?: string
}

export function ThemeToggle({ lang, className = 'icon-button' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const copy = getCopy(lang)

  useEffect(() => {
    setMounted(true)
  }, [])

  const label = mounted
    ? theme === 'dark'
      ? copy.common.themeToLight
      : copy.common.themeToDark
    : ''

  return (
    <button
      className={className}
      type="button"
      aria-label={label || undefined}
      title={label || undefined}
      onClick={toggleTheme}
      suppressHydrationWarning
    >
      {mounted ? theme === 'dark' ? <Sun size={18} /> : <Moon size={18} /> : null}
    </button>
  )
}
