import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/inter-tight/index.css'
import './landing.css'

type WordState = 'in' | 'up' | 'down'

interface Strip {
  span: HTMLSpanElement
  r: number
}

interface GiantInfo {
  el: HTMLElement
  ghost: HTMLElement
  word: string
  strips: Strip[]
  state: WordState
}

const sections = Array.from(document.querySelectorAll<HTMLElement>('.section'))
const track = document.querySelector<HTMLElement>('#track')
const heroCards = Array.from(document.querySelectorAll<HTMLElement>('.hang-card'))
const dotButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.section-dot'))
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (!track || sections.length === 0) {
  throw new Error('SevenEditor landing: missing sections or track')
}

let giants: GiantInfo[] = []
let pos = 0
let idx = 0
let animating = false
let inputEnabled = false
let introDone = false
let pendingDir: 1 | -1 | null = null
let stepTimer: number | null = null
let lastStep = 0
let rafId: number | null = null
let lastWheelTime = 0
let wheelHistory: number[] = []
let wheelArmed = true
let touchStartY: number | null = null
let touchConsumed = false

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

const transformFor = (state: WordState) =>
  state === 'in' ? 'none' : state === 'up' ? 'translateY(-105%)' : 'translateY(105%)'

const setGiantState = (giant: GiantInfo, state: WordState) => {
  giant.state = state
  const transform = transformFor(state)
  giant.strips.forEach(({ span }) => {
    span.style.transform = transform
  })
}

const animateGiant = (
  giant: GiantInfo,
  from: WordState,
  to: WordState,
  baseDelay: number,
) => {
  const fromTransform = transformFor(from)
  const toTransform = transformFor(to)
  giant.strips.forEach(({ span, r }) => {
    span.getAnimations().forEach((animation) => animation.cancel())
    span.style.transform = toTransform
    span.animate(
      [{ transform: fromTransform }, { transform: toTransform }],
      {
        duration: 330,
        delay: baseDelay + r * 260,
        easing:
          to === 'in'
            ? 'cubic-bezier(.22,.8,.3,1)'
            : 'cubic-bezier(.6,0,.8,.4)',
        fill: 'backwards',
      },
    )
  })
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

  giants = []
  document.querySelectorAll<HTMLElement>('.giant').forEach((el) => {
    const ghost = el.querySelector<HTMLElement>('.giant__ghost')
    if (!ghost) return
    const word = ghost.textContent ?? ''
    el.querySelectorAll('.giant__strip').forEach((strip) => strip.remove())

    const targetWidth = el.getBoundingClientRect().width || el.clientWidth
    el.style.fontSize = '100px'
    const naturalWidth = ghost.getBoundingClientRect().width || 1
    const fontSize = (100 * targetWidth) / naturalWidth
    el.style.fontSize = `${fontSize}px`

    const stripWidth = Math.max(6, 26 * scale)
    const count = Math.ceil(targetWidth / stripWidth) + 1
    let seed = word.length * 7 + (word.charCodeAt(0) || 0)
    const strips: Strip[] = []

    for (let index = 0; index < count; index += 1) {
      seed = (seed * 9301 + 49297) % 233280
      const r = seed / 233280
      const strip = document.createElement('div')
      strip.className = 'giant__strip'
      strip.style.left = `${index * stripWidth}px`
      strip.style.width = `${stripWidth + 0.6}px`
      const span = document.createElement('span')
      span.className = 'giant__span'
      span.textContent = word
      span.style.left = `${-index * stripWidth}px`
      strip.appendChild(span)
      el.appendChild(strip)
      strips.push({ span, r })
    }

    const giant: GiantInfo = { el, ghost, word, strips, state: 'down' }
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
  animating = false
  pendingDir = null
  pos = idx
  if (stepTimer !== null) {
    window.clearTimeout(stepTimer)
    stepTimer = null
  }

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
  const enterTargets = Array.from(
    section.querySelectorAll<HTMLElement>('[data-enter]'),
  )
  enterTargets.forEach((element, index) => {
    element.getAnimations().forEach((animation) => animation.cancel())
    element.animate(
      [
        { opacity: 0, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: 520,
        delay: 280 + index * 110,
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
        duration: 420,
        delay: 900 + index * 100,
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
  lastStep = performance.now()
  idx = target

  if (reduceMotion) {
    if (targetWord) setGiantState(targetWord, 'in')
    pos = target
    renderTrack()
    animating = false
    return
  }

  if (currentWord) {
    animateGiant(currentWord, 'in', direction > 0 ? 'up' : 'down', 400)
  }
  if (targetWord) {
    const startState: WordState = direction > 0 ? 'down' : 'up'
    animateGiant(targetWord, startState, 'in', 1100)
  }
  playSectionEnter(target)

  const start = performance.now()
  const duration = 1600

  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration)
    pos = fromPos + (target - fromPos) * easeInOutCubic(t)
    renderTrack()
    if (t < 1) {
      rafId = requestAnimationFrame(tick)
    } else {
      rafId = null
      pos = target
      renderTrack()
      animating = false
    }
  }
  rafId = requestAnimationFrame(tick)
}

const goTo = (target: number, direction?: 1 | -1) => {
  if (!inputEnabled) return
  const next = clamp(Math.round(target), 0, sections.length - 1)
  if (next === idx || animating) return
  startTransition(next, direction ?? (next > idx ? 1 : -1))
}

const requestStep = (direction: 1 | -1) => {
  if (!inputEnabled) return
  const next = clamp(idx + direction, 0, sections.length - 1)
  if (next === idx) return
  const now = performance.now()
  if (animating || now - lastStep < 1650) {
    pendingDir = direction
    if (stepTimer === null) {
      const wait = Math.max(16, lastStep + 1650 - now)
      stepTimer = window.setTimeout(() => {
        stepTimer = null
        const pending = pendingDir
        pendingDir = null
        if (pending !== null) requestStep(pending)
      }, wait)
    }
    return
  }
  startTransition(next, direction)
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

const playHeroIntro = () => {
  const heroWord = giantForSection(0)
  if (heroWord) {
    animateGiant(heroWord, 'down', 'in', 200)

    const rect = heroWord.el.getBoundingClientRect()
    const fontSize = Number.parseFloat(getComputedStyle(heroWord.el).fontSize)
    const centerOffset =
      window.innerWidth / 2 - (rect.left + (rect.width * 0.345) / 2)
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
    .sort(
      (a, b) =>
        Number(a.dataset.drop ?? 0) - Number(b.dataset.drop ?? 0),
    )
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
  inputEnabled = true
  introDone = true
  const current = giantForSection(idx)
  if (current) setGiantState(current, 'in')
}

const startIntro = () => {
  if (reduceMotion) {
    giants.forEach((giant) => setGiantState(giant, 'in'))
    document.documentElement.classList.add('landing-ready')
    enableInput()
    return
  }

  giants.forEach((giant) => setGiantState(giant, 'down'))
  playHeroIntro()
  document.documentElement.classList.add('landing-ready')
  window.setTimeout(enableInput, 3300)
  window.setTimeout(() => {
    if (!inputEnabled) enableInput()
  }, 6000)
}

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

  layout()
  startIntro()
}

window.addEventListener('wheel', (event) => {
  event.preventDefault()
  if (!inputEnabled) return

  const now = performance.now()
  let delta =
    Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
  if (event.deltaMode === 1) delta *= 33
  else if (event.deltaMode === 2) delta *= window.innerHeight
  const magnitude = Math.abs(delta)
  if (magnitude < 1) return

  const gap = now - lastWheelTime
  lastWheelTime = now
  if (gap > 180) {
    wheelHistory = []
    wheelArmed = true
  }

  const previous = wheelHistory.slice(-4)
  const average = previous.length
    ? previous.reduce((sum, value) => sum + value, 0) / previous.length
    : 0
  wheelHistory.push(magnitude)
  if (wheelHistory.length > 8) wheelHistory.shift()

  if (previous.length && magnitude < previous[previous.length - 1] * 0.97) {
    wheelArmed = true
  }

  const impulse =
    wheelArmed && (previous.length === 0 || magnitude > average * 1.35 + 2)
  if (impulse) wheelArmed = false

  const sustained =
    previous.length >= 2 &&
    magnitude >= average * 0.98 &&
    magnitude >= 8 &&
    now - lastStep >= 1650

  if (impulse || sustained) {
    requestStep(delta > 0 ? 1 : -1)
  }
}, { passive: false })

window.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1) return
  touchStartY = event.touches[0].clientY
  touchConsumed = false
}, { passive: true })

window.addEventListener('touchmove', (event) => {
  if (!inputEnabled || event.touches.length !== 1 || touchStartY === null) {
    return
  }
  const delta = touchStartY - event.touches[0].clientY
  if (!touchConsumed && Math.abs(delta) > 40) {
    touchConsumed = true
    requestStep(delta > 0 ? 1 : -1)
  }
  event.preventDefault()
}, { passive: false })

window.addEventListener('touchend', () => {
  touchConsumed = false
  touchStartY = null
}, { passive: true })

window.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const target = event.target as HTMLElement | null
  const interactive = Boolean(target?.closest('input, textarea, select, button, a'))
  if (
    event.key === 'ArrowDown' ||
    event.key === 'PageDown' ||
    (event.key === ' ' && !interactive)
  ) {
    event.preventDefault()
    requestStep(1)
  } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
    event.preventDefault()
    requestStep(-1)
  }
})

dotButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    goTo(index)
  })
})

let resizeTimer: number | null = null
window.addEventListener('resize', () => {
  if (resizeTimer !== null) window.clearTimeout(resizeTimer)
  resizeTimer = window.setTimeout(() => {
    resizeTimer = null
    layout()
  }, 80)
})

void init()

