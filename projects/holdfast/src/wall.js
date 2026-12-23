import { clamp, createLoop, createPointer, isPreview, prefersReducedMotion } from '../../../shared/stage-kit/kit.js'

// The headline is the wall. Letters are holds, the climber hangs from their real edges,
// and everything is measured from the page so it works at any size.
const GRIP = [0.812, 0.018], SHAPE = 1000 / 1500, TAU = Math.PI * 2

export function createWall(root, { fx }, config, emit) {
  const letters = [...root.querySelectorAll('.letter')], title = root.querySelector('h1')
  const body = root.querySelector('.climber'), shade = root.querySelector('.shade'), pointer = createPointer(root)
  const cloud = document.createElement('canvas'); cloud.width = cloud.height = 64
  { const c = cloud.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, 'rgba(238,232,222,.6)'); g.addColorStop(1, 'rgba(222,214,202,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) }
  const ink = document.createElement('canvas').getContext('2d'), dust = []
  let holds = [], on = 1, hand = { x: 0, y: 0 }, size = 400, mode = 'hang', leap = null, face = 1
  let angle = 0, spin = 0, ready = false, paused = prefersReducedMotion(), taps = 0, moves = 0, falls = 0, awake = 0, ratio = 1

  // Upright screens stack the letters in pairs, so she starts on the outside and stays in view.
  const start = () => (root.clientWidth < root.clientHeight ? 3 : config.start)
  function measure() {
    const frame = root.getBoundingClientRect(), style = getComputedStyle(title), px = parseFloat(style.fontSize)
    ink.font = `${px}px ${style.fontFamily}`
    holds = letters.map((node, i) => {
      node.style.transform = ''
      const box = node.getBoundingClientRect(), m = ink.measureText(node.textContent)
      const top = box.top - frame.top + (box.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent
      return { node, x: box.left - frame.left + box.width * (i === 3 ? 0.35 : 0.5), y: top + px * 0.02, left: box.left - frame.left, right: box.right - frame.left, top, foot: top + m.actualBoundingBoxAscent, give: 0, speed: 0 }
    })
    size = Math.min(root.clientHeight * (root.clientWidth < root.clientHeight ? 0.42 : 0.52), root.clientWidth * 1.02)
    ratio = Math.min(1.5, devicePixelRatio || 1); fx.width = Math.round((root.clientWidth + 40) * ratio); fx.height = Math.round((root.clientHeight + 40) * ratio)
    body.style.height = shade.style.height = size + 'px'; body.style.width = shade.style.width = size * SHAPE + 'px'
    if (mode === 'hang') hand = { x: holds[on].x, y: holds[on].y }
    place()
  }
  function place() {
    const set = (node, dx, dy) => { node.style.transform = `translate(${(hand.x - GRIP[0] * size * SHAPE + dx).toFixed(1)}px, ${(hand.y - GRIP[1] * size + dy).toFixed(1)}px) rotate(${angle.toFixed(4)}rad) scaleX(${face})` }
    set(body, 0, 0); set(shade, size * 0.035, size * 0.03)
  }
  function chalk(x, y, amount, power = 1) {
    for (let i = 0; i < amount; i++) { const a = Math.random() * TAU, s = (30 + Math.random() * 190) * power; dust.push({ x, y, dx: Math.cos(a) * s, dy: Math.sin(a) * s * 0.7 - 30, r: 3 + Math.random() * 13, age: 0, life: 0.6 + Math.random() * 1.1 }) }
  }
  function go(to, index, seconds) {
    const from = { ...hand }, way = Math.sign(to.x - from.x)
    if (Math.abs(to.x - from.x) > size * 0.12) face = way > 0 ? 1 : -1
    leap = { from, to, index, t: 0, seconds: seconds ?? clamp(Math.hypot(to.x - from.x, to.y - from.y) / 1500, 0.38, 0.72), lift: size * 0.16 + Math.max(0, from.y - to.y) * 0.12, start: angle, twist: way * 0.55 }
    if (mode === 'hang') { chalk(from.x, from.y, 10, 0.7); holds[on].speed -= 5 }
    mode = 'leap'
  }
  const reach = index => { if (mode === 'leap' || !holds[index]) return; if (index === on && mode === 'hang') { spin += 3.4 * face; return } go(holds[index], index) }
  function miss(x, y) { if (mode === 'hang') go({ x, y }, -1) }

  function update(dt, t) {
    pointer.update(dt)
    for (const h of holds) { h.speed += (-h.give * 260 - h.speed * 13) * dt; h.give += h.speed * dt; h.node.style.transform = Math.abs(h.give) > 0.002 ? `translateY(${(h.give * 14).toFixed(2)}px) scaleY(${(1 - h.give * 0.05).toFixed(4)})` : '' }
    if (mode === 'hang') {
      const lean = pointer.active ? clamp((pointer.px - hand.x) / root.clientWidth, -1, 1) * -0.16 : 0
      spin += ((lean + Math.sin(t * 1.1) * 0.018 - angle) * 26 - spin * 2.6) * dt; angle += spin * dt
      hand = { x: holds[on].x, y: holds[on].y + holds[on].give * 14 }
    } else if (mode === 'leap') {
      leap.t = Math.min(1, leap.t + dt / leap.seconds); const p = leap.t, e = p * p * (3 - 2 * p)
      hand = { x: leap.from.x + (leap.to.x - leap.from.x) * e, y: leap.from.y + (leap.to.y - leap.from.y) * e - Math.sin(p * Math.PI) * leap.lift }
      angle = leap.start * (1 - p) + Math.sin(p * Math.PI) * leap.twist
      if (p === 1) {
        if (leap.index < 0) { mode = 'fall'; falls++; spin = face * 1.7; leap = { dy: -120, dx: face * 60 }; chalk(hand.x, hand.y, 14, 0.6); emit('fall', falls) }
        else { on = leap.index; mode = 'hang'; spin = -face * 3.1; holds[on].speed = 9; chalk(hand.x, hand.y, 34); moves++; emit('move', { moves, letter: letters[on].textContent, top: on < 4 }) }
      }
    } else {
      leap.dy += 2600 * dt; hand.y += leap.dy * dt; hand.x += leap.dx * dt; angle += spin * dt
      if (hand.y > root.clientHeight + size * 0.5) { chalk(clamp(hand.x, 40, root.clientWidth - 40), root.clientHeight + 6, 50, 1.7); angle = 0; hand.y = root.clientHeight + size * 0.3; mode = 'wait'; go(holds[start()], start(), 0.95) }
    }
    place()
    for (const d of dust) { d.age += dt; d.dx *= Math.exp(-dt * 3.4); d.dy = d.dy * Math.exp(-dt * 3.4) + 26 * dt; d.x += d.dx * dt; d.y += d.dy * dt; d.r += dt * 11 }
    for (let i = dust.length; i--;) if (dust[i].age > dust[i].life) dust.splice(i, 1)
  }
  function render() {
    const c = fx.getContext('2d'); c.setTransform(ratio, 0, 0, ratio, 20 * ratio, 20 * ratio); c.clearRect(-20, -20, fx.width, fx.height)
    for (const d of dust) { c.globalAlpha = (1 - d.age / d.life) * 0.75; c.drawImage(cloud, d.x - d.r * 1.6, d.y - d.r * 1.6, d.r * 3.2, d.r * 3.2) }
    c.globalAlpha = 1
  }
  const loop = createLoop({ root, update, render })
  function wake() { if (!paused) return; clearTimeout(awake); loop.setPaused(false); awake = setTimeout(() => { if (paused) loop.setPaused(true) }, 2600) }
  function down(event) {
    if (!ready || event.target.closest('a, button, input')) return
    const frame = root.getBoundingClientRect(), x = event.clientX - frame.left, y = event.clientY - frame.top
    const hit = holds.findIndex(h => x > h.left && x < h.right && y > h.top - 20 && y < h.foot + 12)
    taps++; wake(); if (hit < 0) miss(x, y); else reach(hit)
  }
  root.addEventListener('pointerdown', down); addEventListener('resize', measure)
  let gone = false
  Promise.all([document.fonts.load("80px 'Alfa Slab One'"), body.decode()]).then(() => {
    if (gone) return
    on = start(); ready = true; measure(); root.dataset.ready = 'true'; loop.start(); emit('ready')
    if (!paused && !isPreview) { hand = { x: holds[on].x - size * 0.4, y: root.clientHeight + size * 0.2 }; mode = 'wait'; go(holds[on], on, 0.9) } else loop.redraw()
  }).catch(() => { if (!gone) root.dataset.ready = 'error' })

  return {
    act() { if (!ready) return; taps++; wake(); let next = on; while (next === on) next = Math.floor(Math.random() * holds.length); reach(next) },
    getState: () => ({ ready, living: true, paused, frame: loop.frame(), taps, moves, falls, on: letters[on].textContent, mode }),
    setPaused(value) { paused = value; clearTimeout(awake); loop.setPaused(value) },
    destroy() { gone = true; clearTimeout(awake); loop.destroy(); pointer.destroy(); root.removeEventListener('pointerdown', down); removeEventListener('resize', measure) },
  }
}
