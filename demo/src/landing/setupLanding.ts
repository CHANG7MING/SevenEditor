type WordState = 'in' | 'up' | 'down'

interface GiantInfo {
  el: HTMLElement
  ghost: HTMLElement
  word: string
  stage: HTMLElement
  state: WordState
  version: number
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

const transformFor = (state: WordState) =>
  state === 'in' ? 'none' : state === 'up' ? 'translateY(-105%)' : 'translateY(105%)'

export function setupLanding(root: HTMLElement): () => void {
  const sections = Array.from(root.querySelectorAll<HTMLElement>('.section'))
  const track = root.querySelector<HTMLElement>('#track')
  const heroCards = Array.from(root.querySelectorAll<HTMLElement>('.hang-card'))
  const dotButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('.section-dot'))
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!track || sections.length === 0) return () => undefined

  const previousBodyOverflow = document.body.style.overflow
  const previousHtmlOverflow = document.documentElement.style.overflow
  document.body.style.overflow = 'hidden'
  document.documentElement.style.overflow = 'hidden'
  root.classList.remove('landing-ready')

  let destroyed = false
  let giants: GiantInfo[] = []
  let pos = 0
  let idx = 0
  let animating = false
  let inputEnabled = false
  let introDone = false
  let introTimer: number | null = null
  let failsafeTimer: number | null = null
  let resizeTimer: number | null = null
  let rafId: number | null = null
  let transitionWatchdog: number | null = null
  let lastWheelTime = 0
  let wheelConsumed = false
  let wheelCooldownUntil = 0
  let touchStartY: number | null = null
  let touchConsumed = false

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

  const updateDots = () => {
    dotButtons.forEach((button, index) => {
      const active = index === idx
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-current', active ? 'true' : 'false')
    })
  }

  const updateParallax = () => {
    const p0 = clamp(pos, 0, 1)
    const offset = -0.82 * p0 * window.innerHeight
    heroCards.forEach((card) => {
      card.style.translate = `0 ${offset}px`
    })
  }

  const renderTrack = () => {
    track.style.transform = `translate3d(0, ${-pos * window.innerHeight}px, 0)`
    updateParallax()
    updateDots()
  }

  const layout = () => {
    const height = window.innerHeight
    document.documentElement.style.setProperty('--vh', `${height}px`)
    sections.forEach((section) => {
      section.style.height = `${height}px`
    })

    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (transitionWatchdog !== null) {
      window.clearTimeout(transitionWatchdog)
      transitionWatchdog = null
    }
    animating = false
    pos = idx

    buildGiants()
    if (introDone) {
      const current = giantForSection(idx)
      if (current) setGiantState(current, 'in')
    }
    renderTrack()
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

  const startTransition = (target: number, direction: 1 | -1) => {
    const fromPos = pos
    const currentWord = giantForSection(idx)
    const targetWord = giantForSection(target)

    animating = true
    idx = target

    if (reduceMotion) {
      if (targetWord) settleGiant(targetWord, 'in')
      pos = target
      renderTrack()
      animating = false
      return
    }

    if (currentWord) {
      animateGiant(currentWord, 'in', direction > 0 ? 'up' : 'down', 200)
    }
    if (targetWord) {
      const startState: WordState = direction > 0 ? 'down' : 'up'
      animateGiant(targetWord, startState, 'in', 560)
    }
    playSectionEnter(target)

    const start = performance.now()
    const duration = 1000

    const finish = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      if (transitionWatchdog !== null) {
        window.clearTimeout(transitionWatchdog)
        transitionWatchdog = null
      }
      pos = target
      if (currentWord) settleGiant(currentWord, direction > 0 ? 'up' : 'down')
      if (targetWord) settleGiant(targetWord, 'in')
      renderTrack()
      animating = false
    }

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      pos = fromPos + (target - fromPos) * easeInOutCubic(t)
      renderTrack()
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = null
        finish()
      }
    }
    rafId = requestAnimationFrame(tick)
    // If an animation frame is interrupted, do not leave input permanently
    // locked on a half-finished transition.
    transitionWatchdog = window.setTimeout(finish, duration + 800)
  }

  const goTo = (target: number, direction?: 1 | -1) => {
    if (!inputEnabled) return
    const next = clamp(Math.round(target), 0, sections.length - 1)
    if (next === idx || animating) return
    startTransition(next, direction ?? (next > idx ? 1 : -1))
  }

  const requestStep = (direction: 1 | -1) => {
    if (!inputEnabled || animating) return
    const next = clamp(idx + direction, 0, sections.length - 1)
    if (next === idx) return
    startTransition(next, direction)
  }

  const playHeroIntro = () => {
    const heroWord = giantForSection(0)
    if (heroWord) {
      animateGiant(heroWord, 'down', 'in', 200)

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
          duration: 1600,
          delay: 1600,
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
          duration: 850,
          delay: 2000 + index * 200,
          easing: 'cubic-bezier(.33,1,.68,1)',
          fill: 'backwards',
        },
      )
    })
  }

  const enableInput = () => {
    if (destroyed) return
    inputEnabled = true
    introDone = true
    const current = giantForSection(idx)
    if (current) setGiantState(current, 'in')
  }

  const startIntro = () => {
    if (reduceMotion) {
      giants.forEach((giant) => setGiantState(giant, 'in'))
      root.classList.add('landing-ready')
      enableInput()
      return
    }

    giants.forEach((giant) => setGiantState(giant, 'down'))
    playHeroIntro()
    root.classList.add('landing-ready')
    introTimer = window.setTimeout(enableInput, 3300)
    failsafeTimer = window.setTimeout(() => {
      if (!inputEnabled) enableInput()
    }, 6000)
  }

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault()
    if (!inputEnabled) return

    const now = performance.now()
    const gap = now - lastWheelTime
    lastWheelTime = now
    if (now < wheelCooldownUntil) {
      wheelConsumed = true
      return
    }
    // A long quiet period is required before another wheel gesture can move
    // the page. This swallows trackpad momentum and the tail of a flick.
    if (gap > 350) wheelConsumed = false
    if (wheelConsumed) return

    let delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    if (event.deltaMode === 1) delta *= 33
    else if (event.deltaMode === 2) delta *= window.innerHeight
    if (Math.abs(delta) < 1) return

    // One wheel gesture moves at most one screen. Momentum during or after
    // the transition belongs to the same gesture and is ignored.
    wheelConsumed = true
    if (!animating) {
      wheelCooldownUntil = now + 1000
      requestStep(delta > 0 ? 1 : -1)
    }
  }

  const handleTouchStart = (event: TouchEvent) => {
    if (event.touches.length !== 1) return
    touchStartY = event.touches[0].clientY
    touchConsumed = false
  }

  const handleTouchMove = (event: TouchEvent) => {
    if (!inputEnabled || event.touches.length !== 1 || touchStartY === null) return
    const delta = touchStartY - event.touches[0].clientY
    if (!touchConsumed && Math.abs(delta) > 40) {
      touchConsumed = true
      requestStep(delta > 0 ? 1 : -1)
    }
    event.preventDefault()
  }

  const handleTouchEnd = () => {
    touchConsumed = false
    touchStartY = null
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    const target = event.target as HTMLElement | null
    const interactive = Boolean(target?.closest('input, textarea, select, button, a'))
    if (
      event.key === 'ArrowDown' ||
      event.key === 'PageDown' ||
      (event.key === ' ' && !interactive)
    ) {
      event.preventDefault()
      if (!event.repeat) requestStep(1)
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault()
      if (!event.repeat) requestStep(-1)
    }
  }

  const handleResize = () => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null
      if (!destroyed) layout()
    }, 80)
  }

  const handleDotClick = (index: number) => () => goTo(index)

  dotButtons.forEach((button, index) => {
    button.addEventListener('click', handleDotClick(index))
  })
  window.addEventListener('wheel', handleWheel, { passive: false })
  window.addEventListener('touchstart', handleTouchStart, { passive: true })
  window.addEventListener('touchmove', handleTouchMove, { passive: false })
  window.addEventListener('touchend', handleTouchEnd, { passive: true })
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('resize', handleResize)

  const init = async () => {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('800 100px "Inter Tight Variable"'),
          document.fonts.load('400 16px "Inter Variable"'),
          document.fonts.load('700 16px "Inter Variable"'),
        ]),
        new Promise((resolve) => window.setTimeout(resolve, 2000)),
      ])
      await document.fonts.ready
    } catch {
      // continue with fallback fonts
    }
    if (destroyed) return
    layout()
    startIntro()
  }

  void init()

  return () => {
    destroyed = true
    if (introTimer !== null) window.clearTimeout(introTimer)
    if (failsafeTimer !== null) window.clearTimeout(failsafeTimer)
    if (resizeTimer !== null) window.clearTimeout(resizeTimer)
    if (transitionWatchdog !== null) window.clearTimeout(transitionWatchdog)
    if (rafId !== null) cancelAnimationFrame(rafId)
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('touchstart', handleTouchStart)
    window.removeEventListener('touchmove', handleTouchMove)
    window.removeEventListener('touchend', handleTouchEnd)
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('resize', handleResize)
    dotButtons.forEach((button, index) => {
      button.removeEventListener('click', handleDotClick(index))
    })
    root.classList.remove('landing-ready')
    root.querySelectorAll('*').forEach((element) => {
      element.getAnimations().forEach((animation) => animation.cancel())
    })
    document.body.style.overflow = previousBodyOverflow
    document.documentElement.style.overflow = previousHtmlOverflow
  }
}
