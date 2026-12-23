// Runs one layered scene. A project supplies a rig (where each cut-out sits), a few settings and
// a `play` function that gives the scene its behaviour:
//   play(stage) -> { update(dt, t), draw(c, t), tap(u, v), drag(u, v), release() }
// Everything a scene touches lives on `stage`: layers, plate, pointer, points, emit, ring, burst.

import { clamp, coarsePointer, createLoop, createPointer, fitArt, isPreview, prefersReducedMotion } from './kit.js'
import { createEffects } from './effects.js'
import { createFilm } from './film.js'
import { createPainter } from './gl.js'

const load = src => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image); image.onerror = () => reject(new Error('Could not load ' + src)); image.src = src
})

// A value that chases its target with some bounce.
export function spring(stiffness = 90, damping = 11, value = 0) {
  const s = { value, target: value, speed: 0 }
  s.kick = amount => { s.speed += amount }
  s.step = dt => {
    // Two half steps keep stiff springs stable on slow frames.
    for (let i = 0; i < 2; i++) { s.speed += ((s.target - s.value) * stiffness - s.speed * damping) * dt / 2; s.value += s.speed * dt / 2 }
    return s.value
  }
  return s
}

export function createStage(root, parts, config, emit) {
  const { stage: box, artbox, paint, fx } = parts
  const { rig, art, play, layers: looks = {}, plate: scenery = {} } = config
  const base = config.base + 'art/'
  const pointer = createPointer(root)
  const effects = createEffects(config.effects, config.seed ?? 7)
  const env = { wind: config.wind ?? 0.5, aspect: 1.6, pointer: { u: -1, v: -1, active: false, speed: 0, pressed: 0 } }
  const layers = {}
  for (const layer of [...rig.layers].sort((a, b) => a.z - b.z)) {
    const name = layer.name ?? layer.file.replace('.webp', ''), look = looks[name] ?? {}
    layers[name] = {
      name, file: layer.file, x: layer.x, y: layer.y, w: layer.w, h: layer.h, pivot: look.pivot ?? layer.pivot, home: { x: layer.x, y: layer.y },
      dx: 0, dy: 0, px: 0, py: 0, sx: 1, sy: 1, turn: 0, bend: [0, 0], sway: look.sway ?? [0, 0, 0, 0], anchor: look.anchor ?? [0, 0, 0, 1],
      tint: look.tint ?? [1, 1, 1], add: [0, 0, 0], alpha: look.alpha ?? 1, depth: look.depth ?? 0, hidden: Boolean(look.hidden),
    }
  }
  const plate = { water: [0, 0, 0, 0], waterAmp: 0, rings: new Float32Array(32), glow: [0, 0, 0.1, 0], glowColor: [1, 0.8, 0.5], beam: [0, 0, 0, 0.1], beamOn: 0, dim: 1, lift: [0, 0, 0.1, 0], dye: [1, 1, 1, 0], dyeBox: [-1, -1, 2, 2], ...scenery }
  const order = Object.values(layers)
  let painter = null, view = { width: 1, height: 1, ratio: 1 }, area = { x: 0, y: 0, w: 1, h: 1 }, ready = false, paused = prefersReducedMotion(), awake = 0, taps = 0
  let ringAt = 0

  const film = config.film ? createFilm(base + config.film, { rate: config.filmRate, onReady: () => { root.dataset.film = 'true' } }) : null
  const stage = {
    root, film, layers, plate, points: rig.points, emit, spring, clamp, rig, config,
    pointer: env.pointer, preview: isPreview, touch: coarsePointer(),
    get aspect() { return env.aspect }, get wind() { return env.wind }, set wind(value) { env.wind = value },
    // painting coordinates -> pixels on the effects canvas
    x: u => (area.x + u * area.w) * view.ratio, y: v => (area.y + v * area.h) * view.ratio, unit: () => area.h * view.ratio,
    distance: (u, v, [a, b]) => Math.hypot((u - a) * env.aspect, v - b),
    // where a point of the painting is inside the page, for HTML that sticks to the scene
    place: (u, v) => [area.x + u * area.w - OVER + shift.x, area.y + v * area.h - OVER + shift.y],
    ring(u, v, power = 1) { plate.rings.set([u, v, 0.0001, power], ringAt * 4); ringAt = (ringAt + 1) % 8 },
    // Turn a layer around a point outside it (a rope, a parent limb) on top of its own turn.
    swing(layer, [u, v], angle, own = 0) {
      const a = (layer.home.x + layer.pivot[0] * layer.w - u) * env.aspect, b = layer.home.y + layer.pivot[1] * layer.h - v
      const c = Math.cos(angle), n = Math.sin(angle)
      layer.dx = (a * c - b * n - a) / env.aspect; layer.dy = a * n + b * c - b; layer.turn = angle + own
    },
    wake,
  }
  const OVER = 20, shift = { x: 0, y: 0 }
  const scene = play?.(stage) ?? {}

  function layout() {
    const shown = isPreview && window.frameElement?.getBoundingClientRect().width
    const scale = shown ? Math.min(1, shown / innerWidth) : 1
    const ratio = Math.min(1.5, (devicePixelRatio || 1) * scale)
    const width = box.clientWidth, height = box.clientHeight
    fx.width = Math.max(1, Math.round(width * ratio)); fx.height = Math.max(1, Math.round(height * ratio))
    view = { width, height, ratio }
    area = fitArt(width, height, { width: rig.width, height: rig.height, ...art })
    env.aspect = area.w / area.h
    artbox.style.cssText = `left:${area.x}px;top:${area.y}px;width:${area.w}px;height:${area.h}px`
    painter?.resize(area.w * ratio, area.h * ratio, rig.width)
    scene.layout?.()
    if (ready) loop.redraw()
  }

  function update(dt, time) {
    pointer.update(dt)
    shift.x = -pointer.x * OVER * 0.8; shift.y = -pointer.y * OVER * 0.45
    box.style.transform = `translate3d(${shift.x.toFixed(2)}px, ${shift.y.toFixed(2)}px, 0)`
    Object.assign(env.pointer, {
      u: (pointer.px + OVER - shift.x - area.x) / area.w, v: (pointer.py + OVER - shift.y - area.y) / area.h,
      active: pointer.active, speed: pointer.speed, pressed: pointer.pressed, x: pointer.x, y: pointer.y,
    })
    for (let i = 0; i < 8; i++) if (plate.rings[i * 4 + 3] > 0) { plate.rings[i * 4 + 2] += dt; if (plate.rings[i * 4 + 2] > 3) plate.rings[i * 4 + 3] = 0 }
    for (const layer of order) { layer.px = -pointer.x * layer.depth * 0.012; layer.py = -pointer.y * layer.depth * 0.006 }
    scene.update?.(dt, time)
    effects.update(dt, time, env)
  }
  function render(time, quality) {
    if (painter && film?.fresh()) painter.film(film.video)
    painter?.plate(time, plate)
    if (painter) for (const layer of order) if (!layer.hidden && layer.alpha > 0.003) painter.layer(layer.name, layer)
    const c = fx.getContext('2d')
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'
    c.clearRect(0, 0, fx.width, fx.height)
    effects.render(c, time, { x: area.x * view.ratio, y: area.y * view.ratio, w: area.w * view.ratio, h: area.h * view.ratio }, quality, env)
    scene.draw?.(c, time)
  }
  const loop = createLoop({ root, update, render, onRun: running => { if (running) film?.play(); else film?.pause() } })

  // Paused scenes (and visitors who prefer less motion) still get an answer when they touch something.
  function wake(seconds = 2.4) {
    if (!paused || !ready) return
    clearTimeout(awake); loop.setPaused(false)
    awake = setTimeout(() => { if (paused) loop.setPaused(true) }, seconds * 1000)
  }
  const toArt = event => {
    const r = root.getBoundingClientRect()
    return [(event.clientX - r.left + OVER - shift.x - area.x) / area.w, (event.clientY - r.top + OVER - shift.y - area.y) / area.h]
  }
  let held = null
  const free = event => !event.target.closest('a, button, input, select, label, dialog, .solid')
  const down = event => {
    if (!ready || !free(event)) return
    const [u, v] = toArt(event)
    held = event.pointerId; taps++; wake()
    Object.assign(env.pointer, { u, v })
    scene.tap?.(u, v)
  }
  const move = event => { if (held === event.pointerId) { wake(); scene.drag?.(...toArt(event)) } }
  const up = event => { if (held === event.pointerId) { held = null; scene.release?.() } }
  root.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  addEventListener('resize', layout)

  let gone = false
  const files = { plate: config.still ?? 'plate.webp', ...(config.lit ? { lit: config.lit } : {}), ...Object.fromEntries(order.map(layer => [layer.name, layer.file])) }
  Promise.all(Object.entries(files).map(async ([name, file]) => [name, await load(base + file)])).then(entries => {
    if (gone) return
    try { painter = createPainter(paint, Object.fromEntries(entries)) } catch { root.dataset.flat = 'true' }
    layout(); ready = true; root.dataset.ready = 'true'
    update(1 / 60, 0); loop.start(); loop.redraw(); emit('ready')
  }).catch(() => { if (!gone) root.dataset.ready = 'error' })

  return {
    stage,
    act(...args) { if (!ready) return; taps++; wake(); scene.act?.(...args) },
    getState: () => ({ ready, living: Boolean(painter), paused, film: film ? film.live : null, frame: loop.frame(), taps, ...scene.state?.() }),
    setPaused(value) { paused = value; clearTimeout(awake); loop.setPaused(value) },
    destroy() {
      gone = true; clearTimeout(awake); loop.destroy(); pointer.destroy(); painter?.destroy(); film?.destroy()
      root.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', layout)
    },
  }
}

// Picture-based debris: throw copies of the small cut-outs (leaves, petals, fruit) into the scene.
export function createDebris(stage, names, { gravity = 0.32, drag = 0.7, sway = 0.05, life = 6, floor = 1.1, limit = 70 } = {}) {
  const bits = [], images = names.map(name => { const image = new Image(); image.src = stage.config.base + 'art/' + stage.layers[name].file; return [image, stage.layers[name]] })
  return {
    bits,
    add(u, v, du = 0, dv = 0, size = 1) {
      if (bits.length >= limit) bits.shift()
      const [image, layer] = images[Math.floor(Math.random() * images.length)]
      bits.push({ u, v, du, dv, image, w: layer.w * size, h: layer.h * size, a: Math.random() * 7, spin: (Math.random() - 0.5) * 5, flip: Math.random() * 7, age: 0, rest: 0 })
    },
    update(dt) {
      for (const b of bits) {
        b.age += dt
        if (b.v >= floor && b.dv > 0) { b.dv = 0; b.du = 0; b.rest += dt; continue }
        b.dv += gravity * dt; b.dv *= Math.exp(-drag * dt * 1.6); b.du *= Math.exp(-drag * dt)
        b.u += (b.du + Math.sin(b.age * 2.6 + b.flip) * sway + stage.wind * 0.01) * dt; b.v += b.dv * dt
        b.a += b.spin * dt
      }
      while (bits.length && bits[0].age > life) bits.shift()
    },
    draw(c) {
      const k = stage.unit()
      for (const b of bits) {
        if (!b.image.complete) continue
        const w = b.w * k * stage.aspect, h = b.h * k
        c.globalAlpha = clamp((life - b.age) * 1.5, 0, 1)
        c.setTransform(1, 0, 0, 1, stage.x(b.u), stage.y(b.v)); c.rotate(b.a); c.scale(b.rest ? 1 : Math.cos(b.age * 3 + b.flip) * 0.75 + 0.25, 1)
        c.drawImage(b.image, -w / 2, -h / 2, w, h)
      }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1
    },
  }
}
