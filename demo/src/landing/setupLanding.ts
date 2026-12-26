export function setupLanding(root: HTMLElement): () => void {
  const sections = Array.from(root.querySelectorAll<HTMLElement>('.section'))
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('.section-dot'))
  const cleanups: Array<() => void> = []

  root.classList.add('landing-ready')
  dots.forEach((button, index) => {
    const onClick = () => sections[index]?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
    button.addEventListener('click', onClick)
    cleanups.push(() => button.removeEventListener('click', onClick))
  })

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const index = sections.indexOf(entry.target as HTMLElement)
        dots.forEach((button, dotIndex) => {
          const active = dotIndex === index
          button.classList.toggle('is-active', active)
          if (active) button.setAttribute('aria-current', 'true')
          else button.removeAttribute('aria-current')
        })
      })
    }, { rootMargin: '-35% 0px -55% 0px' })
    sections.forEach((section) => observer.observe(section))
    cleanups.push(() => observer.disconnect())
  }

  return () => cleanups.forEach((cleanup) => cleanup())
}
