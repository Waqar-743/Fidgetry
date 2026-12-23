import rig from './rig.json'

// Take hold of the arrow and pull. It resists, then it pops. The meadow keeps growing either way.
function play(stage) {
  const { layers, points, pointer, spring, clamp } = stage
  const { arrow, visor } = layers, hit = points.arrowHit
  const quiver = spring(260, 7), lid = spring(80, 7), away = { u: 0, v: 0, turn: 0, du: 0, dv: 0, spin: 0 }
  const tail = [arrow.home.x + 0.05, arrow.home.y + 0.05]
  const axis = [(tail[0] - hit[0]) * stage.aspect, tail[1] - hit[1]], length = Math.hypot(...axis)
  axis[0] /= length; axis[1] /= length
  const flowers = [1, 2, 3, 4, 5, 6].map(i => { const image = new Image(); image.src = `${stage.config.base}art/flower-${i}.webp`; return image })
  const blooms = [], sparks = []
  let mode = 'stuck', pull = 0, grip = null, timer = 0, pulled = 0, open = false

  const onArrow = (u, v) => {
    const x = (u - hit[0]) * stage.aspect, y = v - hit[1], along = clamp(x * axis[0] + y * axis[1] - pull, 0, length + 0.05)
    return Math.hypot(x - axis[0] * (along + pull), y - axis[1] * (along + pull)) < 0.055
  }
  const onVisor = (u, v) => u > visor.home.x - 0.01 && u < visor.home.x + visor.w && v > visor.home.y - (open ? 0.1 : 0) && v < visor.home.y + visor.h
  function bloom(u, v, n = 3) {
    for (let i = 0; i < n; i++) {
      if (blooms.length > 80) blooms.shift()
      blooms.push({ u: u + (Math.random() - 0.5) * 0.09, v: v + (Math.random() - 0.2) * 0.07, s: 0.03 + Math.random() * 0.035, age: -i * 0.09, phase: Math.random() * 6, image: flowers[i % 6] })
    }
  }
  function spray(u, v, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 0.1 + Math.random() * 0.4; sparks.push({ u, v, du: Math.cos(a) * s, dv: Math.sin(a) * s - 0.1, age: 0 }) } }
  function pop(power = 1) {
    if (mode !== 'stuck') return
    mode = 'flying'; timer = 0; grip = null; pulled++
    Object.assign(away, { u: 0, v: 0, turn: 0, du: axis[0] * 0.8 * power, dv: axis[1] * 0.9 * power - 0.25, spin: -4 - Math.random() * 4 })
    spray(...hit, 16); lid.kick(3); stage.emit('pulled', pulled)
    for (let i = 0; i < 7; i++) bloom(0.05 + Math.random() * 0.42, 0.62 + Math.random() * 0.32, 2)
  }
  function flip() { open = !open; lid.target = open ? 1 : 0; lid.kick(open ? 3 : -3); spray(visor.home.x + visor.w * 0.93, points.visorHinge[1], 5); stage.emit('visor', open) }
  return {
    update(dt, t) {
      quiver.step(dt); lid.step(dt)
      visor.turn = lid.value * 0.72 + Math.sin(t * 0.9) * 0.006
      if (mode === 'stuck') {
        if (!grip) pull += (0 - pull) * Math.min(1, dt * 14)
        const near = pointer.active && onArrow(pointer.u, pointer.v)
        if (near && !grip) quiver.value += Math.sin(t * 60) * 0.0025
        arrow.dx = axis[0] * pull / stage.aspect; arrow.dy = axis[1] * pull; arrow.turn = quiver.value * 0.16 + (grip ? Math.sin(t * 70) * pull * 0.12 : 0); arrow.alpha = 1
      } else if (mode === 'flying') {
        timer += dt; away.dv += 1.5 * dt; away.u += away.du * dt / stage.aspect; away.v += away.dv * dt; away.turn += away.spin * dt
        arrow.dx = pull * axis[0] / stage.aspect + away.u; arrow.dy = pull * axis[1] + away.v; arrow.turn = away.turn; arrow.alpha = clamp(3 - timer * 1.6, 0, 1)
        if (timer > 5.5) { mode = 'incoming'; timer = 0 }
      } else {
        // The next one arrives from the left, because of course it does.
        timer += dt * 4.2
        const p = Math.min(1, timer); pull = 0; arrow.turn = 0; arrow.alpha = p; arrow.dx = axis[0] * (1 - p) * 1.5 / stage.aspect; arrow.dy = axis[1] * (1 - p) * 1.5
        if (p === 1) { mode = 'stuck'; quiver.kick(9); spray(...hit, 9); stage.emit('hit') }
      }
      for (const b of blooms) b.age += dt
      for (const s of sparks) { s.age += dt; s.dv += dt * 0.8; s.u += s.du * dt / stage.aspect; s.v += s.dv * dt }
      while (sparks.length && sparks[0].age > 0.7) sparks.shift()
    },
    draw(c, t) {
      const k = stage.unit()
      for (const b of blooms) {
        if (b.age < 0 || !b.image.complete) continue
        const p = Math.min(1, b.age * 1.9), grow = 1 + 1.6 * (p - 1) ** 3 + 0.6 * (p - 1) ** 2, size = k * b.s * Math.max(0, grow), sway = Math.sin(t * 1.4 + b.phase) * 0.12
        c.setTransform(1, 0, 0, 1, stage.x(b.u), stage.y(b.v)); c.rotate(sway)
        c.strokeStyle = '#4d5a1e'; c.lineWidth = k * 0.003; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(size * 0.12, size * 0.8, 0, size * 1.6 * p); c.stroke()
        c.drawImage(b.image, -size / 2, -size / 2, size, size)
      }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ffd489'; c.lineWidth = k * 0.0025; c.lineCap = 'round'
      for (const s of sparks) { c.globalAlpha = 1 - s.age / 0.7; c.beginPath(); c.moveTo(stage.x(s.u), stage.y(s.v)); c.lineTo(stage.x(s.u - s.du * 0.03), stage.y(s.v - s.dv * 0.03)); c.stroke() }
      c.globalAlpha = 1
      if (grip) { const p = pull / 0.2; c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#fff4d8'; c.lineWidth = k * 0.006; c.beginPath(); c.arc(stage.x(pointer.u), stage.y(pointer.v), k * 0.04, -1.57, -1.57 + p * 6.28); c.stroke() }
    },
    tap(u, v) {
      if (mode === 'stuck' && onArrow(u, v)) grip = { along: (u - hit[0]) * stage.aspect * axis[0] + (v - hit[1]) * axis[1] - pull }
      else if (onVisor(u, v)) flip()
      else bloom(u, v, 4)
    },
    drag(u, v) {
      if (!grip) return
      Object.assign(pointer, { u, v })
      const wanted = (u - hit[0]) * stage.aspect * axis[0] + (v - hit[1]) * axis[1] - grip.along
      pull = clamp(wanted * 0.7, 0, 0.2)
      if (pull >= 0.2) pop(1.2)
    },
    release() { if (grip) { grip = null; quiver.kick(6) } },
    act() { if (mode === 'stuck') { pull = 0.12; pop() } else flip() },
    state: () => ({ pulled, open, mode }),
  }
}

const flower = { depth: 0.6, sway: [0.004, 3, 1.4, 0], anchor: [0.5, 1, 0, -1] }
export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.85, focusY: 0.35, portraitFocusX: 0.68, portraitHeight: 0.6 },
  plate: { glow: [0.31, 0.2, 0.3, 0.1], glowColor: [1, 0.65, 0.3] },
  layers: { arrow: {}, visor: {}, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => [`flower-${i}`, flower])) },
  effects: [
    { kind: 'particles', sprite: 'glow', colors: ['#ffdf9a'], count: 34, area: [0, 0.2, 1, 1], size: [0.12, 0.35], vel: [0.008, -0.008], sway: 0.012, twinkle: 0.6 },
    { kind: 'particles', sprite: 'butterfly', colors: ['#fff3d2', '#f0b45a'], count: 5, area: [0, 0.4, 0.55, 0.85], size: [0.5, 0.8], vel: [0.012, 0], sway: 0.05, spin: 0 },
  ],
}
