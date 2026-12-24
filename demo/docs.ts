import hljs from 'highlight.js/lib/common'
import {
  Bold,
  Image as ImageIcon,
  Code,
  FileText,
  GripVertical,
  Layers,
  Link,
  ListTree,
  Menu,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Table,
  Type,
  createElement,
  type IconNode,
} from 'lucide'
import '@fontsource-variable/inter/index.css'
import '@fontsource/lora/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './site.css'
import { setupTheme } from './theme'

const icons: Record<string, IconNode> = {
  block: GripVertical,
  bold: Bold,
  image: ImageIcon,
  code: Code,
  file: FileText,
  layers: Layers,
  link: Link,
  list: ListTree,
  menu: Menu,
  palette: Palette,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  table: Table,
  type: Type,
}

document.querySelectorAll<HTMLElement>('[data-feature-icon]').forEach((element) => {
  const name = element.dataset.featureIcon ?? ''
  const icon = icons[name]
  if (!icon) return
  element.replaceChildren(createElement(icon, { width: 20, height: 20 }))
})

document.querySelectorAll<HTMLElement>('.code-block').forEach((block) => {
  const code = block.querySelector('code')
  const copy = block.querySelector<HTMLButtonElement>('[data-copy]')
  if (!code) return
  if (code.dataset.highlighted !== 'yes') {
    hljs.highlightElement(code)
    code.dataset.highlighted = 'yes'
  }
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent ?? '')
      copy.textContent = 'Copied'
      window.setTimeout(() => {
        copy.textContent = 'Copy'
      }, 1500)
    } catch {
      copy.textContent = 'Press ⌘C'
      window.setTimeout(() => {
        copy.textContent = 'Copy'
      }, 1500)
    }
  })
})

const tocLinks = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('.docs-nav__link'),
).filter((link) => (link.getAttribute('href') ?? '').startsWith('#'))
const headings = tocLinks
  .map((link) => {
    const id = link.getAttribute('href')?.replace('#', '')
    return id ? (document.getElementById(id) as HTMLElement | null) : null
  })
  .filter((heading): heading is HTMLElement => Boolean(heading))

if ('IntersectionObserver' in window && headings.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (!visible) return
      tocLinks.forEach((link) => {
        link.classList.toggle(
          'is-active',
          link.getAttribute('href') === `#${visible.target.id}`,
        )
      })
    },
    { rootMargin: '0px 0px -70% 0px', threshold: 0 },
  )
  headings.forEach((heading) => observer.observe(heading))
}

setupTheme()
