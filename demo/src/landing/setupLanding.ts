type WordState = 'in' | 'up' | 'down'

interface GiantInfo {
  el: HTMLElement
  ghost: HTMLElement
  word: string
  stage: HTMLElement
  state: WordState
  version: number
}

const transformFor = (state: WordState) =>
  state === 'in' ? 'none' : state === 'up' ? 'translateY(-105%)' : 'translateY(105%)'

export function setupLanding(root: HTMLElement): () => void {
  const sections = Array.from(root.querySelectorAll<HTMLElement>('.section'))
  const dotButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('.section-dot'))
  const heroCards = Array.from(root.querySelectorAll<HTMLElement>('.hang-card'))
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (sections.length === 0) return () => undefined

  const cleanups: Array<() => void> = []
  let destroyed = false
  let giants: GiantInfo[] = []
  let activeIndex = 0
  let observer: IntersectionObserver | null = null
  let resizeTimer: number | null = null

  root.classList.remove('landing-ready', 'landing-animate')
  sections.forEach((section) => section.classList.remove('is-revealed'))
  root.classList.toggle('landing-animate', !reduceMotion)

  const setGiantState = (giant: GiantInfo, state: WordState) => {
    giant.state = state
    giant.stage.style.transform = transformFor(state)
  }

  const settleGiant = (giant: GiantInfo, state: WordState) => {
    giant.stage.getAnimations().forEach((animation) => animation.cancel())
    setGiantState(giant, state)
  }

  const animateGiant = (
    giant: GiantInfo,
    from: WordState,
    to: WordState,
    baseDelay: number,
  ) => {
    const fromTransform = transformFor(from)
    const toTransform = transformFor(to)
    giant.version += 1
    const version = giant.version
    const stage = giant.stage
    stage.getAnimations().forEach((animation) => animation.cancel())
    stage.style.transform = toTransform
    const animation = stage.animate(
      [{ transform: fromTransform }, { transform: toTransform }],
      {
        duration: 360,
        delay: baseDelay,
        easing:
          to === 'in'
            ? 'cubic-bezier(.22,.8,.3,1)'
            : 'cubic-bezier(.6,0,.8,.4)',
        fill: 'backwards',
      },
    )
    void animation.finished
      .then(() => {
        if (giant.version === version && giant.state === to) {
          animation.cancel()
          stage.style.transform = toTransform
        }
      })
      .catch(() => undefined)
    giant.state = to
  }

  const giantForSection = (index: number) =>
    giants.find((giant) => giant.el.closest('.section') === sections[index])

  const buildGiants = () => {
    const portrait =
      window.innerWidth / window.innerHeight < 1.05 || window.innerWidth < 820
    const frameWidth = portrait ? 390 : 1440
    const frameHeight = portrait ? 844 : 810
    const scale = Math.min(window.innerWidth / frameWidth, window.innerHeight / frameHeight)
    const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2))

    giants = []
    root.querySelectorAll<HTMLElement>('.giant').forEach((el) => {
      const ghost = el.querySelector<HTMLElement>('.giant__ghost')
      if (!ghost) return
      const word = ghost.textContent ?? ''
      el.querySelectorAll('.giant__strips, .giant__strip').forEach((strip) => strip.remove())

      const targetWidth = el.getBoundingClientRect().width || el.clientWidth
      el.style.fontSize = '100px'
      const naturalWidth = ghost.getBoundingClientRect().width || 1
      const fontSize = (100 * targetWidth) / naturalWidth
      el.style.fontSize = `${fontSize}px`

      const stripWidth = Math.max(6, Math.round(Math.max(6, 26 * scale) * dpr) / dpr)
      const count = Math.ceil(targetWidth / stripWidth) + 1
      const stage = document.createElement('div')
      stage.className = 'giant__strips'

      for (let index = 0; index < count; index += 1) {
        const strip = document.createElement('div')
        strip.className = 'giant__strip'
        strip.style.left = `${index * stripWidth}px`
        strip.style.width = `${stripWidth + 1.5}px`
        const span = document.createElement('span')
        span.className = 'giant__span'
        span.textContent = word
        span.style.left = `${-index * stripWidth}px`
        strip.appendChild(span)
        stage.appendChild(strip)
      }

      el.appendChild(stage)
      const giant: GiantInfo = { el, ghost, word, stage, state: 'down', version: 0 }
      setGiantState(giant, 'down')
      giants.push(giant)
    })
  }

  const updateDots = (index: number) => {
    dotButtons.forEach((button, dotIndex) => {
      const active = dotIndex === index
      button.classList.toggle('is-active', active)
      if (active) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    })
  }

  const playSectionEnter = (target: number) => {
    if (reduceMotion) return
    const section = sections[target]
    const enterTargets = Array.from(section.querySelectorAll<HTMLElement>('[data-enter]'))
    enterTargets.forEach((element, index) => {
      element.getAnimations().forEach((animation) => animation.cancel())
      element.animate(
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 420,
          delay: 160 + index * 80,
          easing: 'cubic-bezier(.2,.7,.3,1)',
          fill: 'backwards',
        },
      )
    })

    const specs = Array.from(section.querySelectorAll<HTMLElement>('.spec'))
    specs.forEach((spec, index) => {
      spec.getAnimations().forEach((animation) => animation.cancel())
      spec.animate(
        [
          { opacity: 0, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 340,
          delay: 520 + index * 80,
          easing: 'cubic-bezier(.2,.7,.3,1)',
          fill: 'backwards',
        },
      )
    })
  }

  const revealSection = (index: number) => {
    const section = sections[index]
    if (!section || section.classList.contains('is-revealed')) return
    section.classList.add('is-revealed')
    playSectionEnter(index)
  }

  const playHeroIntro = () => {
    const heroWord = giantForSection(0)
    if (heroWord) {
      animateGiant(heroWord, 'down', 'in', 100)

      const rect = heroWord.el.getBoundingClientRect()
      const fontSize = Number.parseFloat(getComputedStyle(heroWord.el).fontSize)
      const centerOffset = window.innerWidth / 2 - (rect.left + (rect.width * 0.345) / 2)
      heroWord.el.style.transformOrigin = `0 ${fontSize * 1.05}px`
      heroWord.el.animate(
        [
          { transform: `translate(${centerOffset}px, 0) scale(0.345)` },
          { transform: 'none' },
        ],
        {
          duration: 1200,
          delay: 250,
          easing: 'cubic-bezier(.65,0,.35,1)',
          fill: 'backwards',
        },
      )
    }

    const orderedCards = heroCards
      .slice()
      .sort((a, b) => Number(a.dataset.drop ?? 0) - Number(b.dataset.drop ?? 0))
    orderedCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect()
      card.animate(
        [
          { transform: `translateY(-${rect.bottom + 40}px)` },
          { transform: 'none' },
        ],
        {
          duration: 760,
          delay: 350 + index * 140,
          easing: 'cubic-bezier(.33,1,.68,1)',
          fill: 'backwards',
        },
      )
    })
  }

  const activateSection = (next: number) => {
    if (next < 0 || next >= sections.length) return
    if (next === activeIndex) return
    const direction = next > activeIndex ? 1 : -1
    const previousWord = giantForSection(activeIndex)
    const targetWord = giantForSection(next)

    if (!reduceMotion) {
      if (previousWord) animateGiant(previousWord, 'in', direction > 0 ? 'up' : 'down', 0)
      if (targetWord) animateGiant(targetWord, direction > 0 ? 'down' : 'up', 'in', 80)
    } else {
      if (previousWord) settleGiant(previousWord, direction > 0 ? 'up' : 'down')
      if (targetWord) settleGiant(targetWord, 'in')
    }

    activeIndex = next
    revealSection(next)
    updateDots(next)
  }

  const getScrollActive = () => {
    const line = window.scrollY + window.innerHeight * 0.4
    let index = 0
    sections.forEach((section, sectionIndex) => {
      const top = section.getBoundingClientRect().top + window.scrollY
      if (top <= line) index = sectionIndex
    })
    return index
  }

  const setupObserver = () => {
    if (!('IntersectionObserver' in window)) {
      sections.forEach((_, index) => revealSection(index))
      return
    }
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || destroyed) return
          const index = sections.indexOf(entry.target as HTMLElement)
          if (index >= 0) activateSection(index)
        })
      },
      { rootMargin: '-35% 0px -55% 0px' },
    )
    sections.forEach((section) => observer?.observe(section))
    cleanups.push(() => observer?.disconnect())
  }

  const handleResize = () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null
      if (destroyed) return
      buildGiants()
      const current = giantForSection(activeIndex)
      if (current) setGiantState(current, 'in')
    }, 80)
  }

  dotButtons.forEach((button, index) => {
    const onClick = () => {
      sections[index]?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
      })
    }
    button.addEventListener('click', onClick)
    cleanups.push(() => button.removeEventListener('click', onClick))
  })

  const init = async () => {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('800 100px "Inter Tight Variable"'),
          document.fonts.load('400 16px "Inter Variable"'),
          document.fonts.load('700 16px "Inter Variable"'),
        ]),
        new Promise((resolve) => window.setTimeout(resolve, 1500)),
      ])
      await document.fonts.ready
    } catch {
      // continue with fallback fonts
    }
    if (destroyed) return

    activeIndex = getScrollActive()
    buildGiants()

    if (reduceMotion) {
      root.classList.add('landing-ready')
      giants.forEach((giant) => setGiantState(giant, 'in'))
      sections.forEach((_, index) => revealSection(index))
      updateDots(activeIndex)
    } else {
      if (activeIndex === 0) {
        playHeroIntro()
        root.classList.add('landing-ready')
      } else {
        root.classList.add('landing-ready')
        const current = giantForSection(activeIndex)
        if (current) animateGiant(current, 'down', 'in', 80)
      }
      revealSection(activeIndex)
      updateDots(activeIndex)
    }

    setupObserver()
    window.addEventListener('resize', handleResize)
    cleanups.push(() => window.removeEventListener('resize', handleResize))
  }

  void init()

  return () => {
    destroyed = true
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    cleanups.forEach((cleanup) => cleanup())
    root.classList.remove('landing-ready', 'landing-animate')
    root.querySelectorAll<HTMLElement>('.section').forEach((section) => {
      section.classList.remove('is-revealed')
    })
    root.querySelectorAll<HTMLElement>('*').forEach((element) => {
      element.getAnimations().forEach((animation) => animation.cancel())
    })
  }
}
