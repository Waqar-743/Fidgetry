// Runs one hero: lays the painting out, drives the living shader and the effects layer,
// adds pointer parallax (scene one way, copy the other) and exposes window.__heroScene.

import { coarsePointer, createLoop, createPointer, fitArt, isPreview } from './kit.js'
import { createPainting } from './painting.js'
import { createEffects } from './effects.js'

const OVERSCAN = 22

export function createScene(root, parts, config) {
  const { stage, artbox, painting, canvas, image, copy } = parts
  const pointer = createPointer(root)
  const flags = Object.fromEntries((config.toggles ?? []).map(t => [t.key, Boolean(t.on)]))
  const effects = createEffects(config.effects, config.seed)
  const gated = createEffects(config.toggledEffects ?? [], (config.seed ?? 7) + 1)
  const extra = config.extend?.({ root, parts, flags }) ?? null
  let view, box, devBox, living = null, strength = config.wind ?? 0.5, ready = false
  const env = { wind: strength, aspect: 1, pointer: { u: -1, v: -1, active: false, speed: 0, pressed: 0 }, flags }
  const parallax = config.parallax ?? 1

  function layout() {
    // CSS scales the desktop iframe down to its card. Match its visible pixel budget.
    const displayWidth = isPreview && window.frameElement?.getBoundingClientRect().width
    const scale = displayWidth && innerWidth ? Math.min(1, displayWidth / innerWidth) : 1
    const ratio = Math.min(config.dpr ?? 1.5, (devicePixelRatio || 1) * scale)
    const width = canvas.clientWidth, height = canvas.clientHeight
    canvas.width = Math.max(1, Math.round(width * ratio)); canvas.height = Math.max(1, Math.round(height * ratio))
    view = { context: canvas.getContext('2d'), width, height, ratio }
    box = fitArt(width, height, config.art)
    devBox = { x: box.x * ratio, y: box.y * ratio, w: box.w * ratio, h: box.h * ratio }
    env.aspect = box.w / box.h
    artbox.style.cssText = `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`
    living?.resize(box.w, box.h, ratio)
    extra?.layout?.(box, view)
    loop.redraw()
  }

  function update(dt, time) {
    pointer.update(dt)
    const shift = OVERSCAN * parallax
    stage.style.transform = `translate3d(${(-pointer.x * shift).toFixed(2)}px, ${(-pointer.y * shift * 0.5).toFixed(2)}px, 0)`
    if (copy) copy.style.transform = `translate3d(${(pointer.x * 6 * parallax).toFixed(2)}px, ${(pointer.y * 4 * parallax).toFixed(2)}px, 0)`
    // pointer in painting coordinates (the stage is offset by the overscan and the parallax shift)
    const sx = pointer.px + OVERSCAN + pointer.x * shift, sy = pointer.py + OVERSCAN + pointer.y * shift * 0.5
    Object.assign(env.pointer, { u: (sx - box.x) / box.w, v: (sy - box.y) / box.h, active: pointer.active, speed: pointer.speed, pressed: pointer.pressed })
    env.wind = strength
    effects.update(dt, time, env)
    if (Object.values(flags).some(Boolean)) gated.update(dt, time, env)
    extra?.update?.(dt, time, env)
  }

  function render(time, quality) {
    const glowBoost = config.glowToggle && flags[config.glowToggle] ? config.glowBoost ?? 1.8 : 1
    if (living) { living.glow = (config.living?.glow?.[3] ?? 0) * glowBoost; living.setScale(0.5 + quality * 0.5) }
    living?.render(time, strength, { u: env.pointer.u, v: env.pointer.v, amount: pointer.active ? 1 : 0 })
    const c = view.context
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.clearRect(0, 0, canvas.width, canvas.height)
    extra?.renderBelow?.(c, time, devBox, view)
    effects.render(c, time, devBox, quality, env)
    if (Object.values(flags).some(Boolean)) gated.render(c, time, devBox, quality, env)
    extra?.render?.(c, time, devBox, view)
  }

  const loop = createLoop({ root, update, render })
  function start() {
    try { living = createPainting(painting, image, config.living) } catch { living = null }
    root.dataset.living = String(Boolean(living))
    layout()
    ready = true
    root.dataset.ready = 'true'
    loop.start()
  }
  addEventListener('resize', layout)
  if (coarsePointer()) root.dataset.touch = 'true'
  const begin = () => (image.complete && image.naturalWidth ? image.decode() : new Promise(r => image.addEventListener('load', r, { once: true }))).catch(() => {})
  begin().then(start)

  return {
    getState: () => ({ ready, living: Boolean(living), paused: loop.isPaused(), frame: loop.frame(), quality: loop.quality, pointer: { x: pointer.x, y: pointer.y }, strength, flags: { ...flags } }),
    setPaused: value => loop.setPaused(value),
    setWind: value => { strength = value; if (ready) loop.redraw() },
    setFlag: (key, value) => { flags[key] = value; root.dataset[key] = String(value); extra?.flag?.(key, value); if (ready) loop.redraw() },
    destroy() { loop.destroy(); pointer.destroy(); living?.destroy(); removeEventListener('resize', layout) },
  }
}
