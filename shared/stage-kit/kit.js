// Small runtime helpers shared by every Fidgetry hero.

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const isPreview = window.self !== window.top || new URLSearchParams(location.search).has('preview')
export const coarsePointer = () => matchMedia('(pointer: coarse)').matches

// Deterministic pseudo-random numbers so every load composes the same scene.
export function random(seed = 1) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) >>> 0
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Where the painting sits on the stage. Landscape screens cover around a focal point;
// portrait screens anchor the painting to the bottom and let CSS continue the sky above.
export function fitArt(viewWidth, viewHeight, art) {
  const { width, height, focusX = 0.5, focusY = 0.5, portraitFocusX = focusX, portraitHeight = 0.66, portraitLift = 0, portraitFocusY = 1 } = art
  const ratio = width / height
  if (viewWidth / viewHeight >= 1.05) {
    const scale = Math.max(viewWidth / width, viewHeight / height)
    const w = width * scale, h = height * scale
    return { x: (viewWidth - w) * focusX, y: (viewHeight - h) * focusY, w, h }
  }
  const h = Math.max(viewHeight * portraitHeight, viewWidth / ratio)
  const w = h * ratio
  return { x: (viewWidth - w) * portraitFocusX, y: viewHeight * (1 - portraitLift) - h + Math.max(0, h - viewHeight) * (1 - portraitFocusY), w, h }
}

// Smoothed pointer: x/y in -1..1 for parallax, px/py in root pixels for local effects.
export function createPointer(element) {
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -9999, py: -9999, speed: 0, active: false, pressed: 0 }
  let lastX = 0, lastY = 0, lastTime = 0
  function move(event) {
    const rect = element.getBoundingClientRect()
    pointer.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.ty = ((event.clientY - rect.top) / rect.height) * 2 - 1
    pointer.px = event.clientX - rect.left
    pointer.py = event.clientY - rect.top
    const now = performance.now()
    if (lastTime) {
      const distance = Math.hypot(event.clientX - lastX, event.clientY - lastY)
      pointer.speed = Math.min(1, Math.max(pointer.speed, distance / Math.max(8, now - lastTime) / 2.5))
    }
    lastX = event.clientX; lastY = event.clientY; lastTime = now
    pointer.active = true
  }
  function leave() { pointer.tx = 0; pointer.ty = 0; pointer.active = false; pointer.px = pointer.py = -9999; lastTime = 0 }
  function down(event) { if (!event.target.closest('a,button,input,label')) { move(event); pointer.pressed = 1 } }
  element.addEventListener('pointermove', move, { passive: true })
  element.addEventListener('pointerdown', down, { passive: true })
  element.addEventListener('pointerleave', leave)
  pointer.update = dt => {
    const ease = 1 - Math.exp(-dt * 4)
    pointer.x += (pointer.tx - pointer.x) * ease
    pointer.y += (pointer.ty - pointer.y) * ease
    pointer.speed *= Math.exp(-dt * 2.2)
    pointer.pressed = Math.max(0, pointer.pressed - dt * 1.4)
  }
  pointer.destroy = () => {
    element.removeEventListener('pointermove', move)
    element.removeEventListener('pointerdown', down)
    element.removeEventListener('pointerleave', leave)
  }
  return pointer
}

// Frame loop that sleeps while paused, hidden or scrolled away, and sheds detail when slow.
export function createLoop({ root, update, render, onRun }) {
  let paused = prefersReducedMotion(), hidden = document.hidden, visible = true, started = false
  let frame = 0, id = 0, last = 0, time = 0, slow = 0, fast = 0
  const ceiling = isPreview ? 0.6 : 1
  let quality = ceiling
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    if (last) {
      const ms = now - last
      slow = ms > 28 ? slow + 1 : 0
      fast = ms < 18 ? fast + 1 : 0
      if (slow > 45 && quality > 0.4) { quality = Math.max(0.4, quality - 0.2); slow = 0 }
      if (fast > 240 && quality < ceiling) { quality = Math.min(ceiling, quality + 0.1); fast = 0 }
    }
    last = now; time += dt; frame++
    update(dt, time, quality)
    render(time, quality)
    id = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(id); id = 0; last = 0
    const running = started && !paused && !hidden && visible
    if (running) id = requestAnimationFrame(tick)
    onRun?.(running)
    root.dataset.paused = String(paused)
  }
  const onVisibility = () => { hidden = document.hidden; sync() }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  observer.observe(root)
  document.addEventListener('visibilitychange', onVisibility)
  return {
    start() { started = true; sync() },
    get quality() { return quality },
    setPaused(value) { paused = value; sync() },
    isPaused: () => paused,
    frame: () => frame,
    time: () => time,
    redraw: () => render(time, quality),
    destroy() { started = false; cancelAnimationFrame(id); observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility) },
  }
}

// An off-screen bitmap painted once (at 2x) and then stamped with drawImage.
export function makeSprite(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * 2); canvas.height = Math.ceil(height * 2)
  const context = canvas.getContext('2d')
  context.scale(2, 2)
  paint(context, width, height)
  return { canvas, width, height }
}

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
