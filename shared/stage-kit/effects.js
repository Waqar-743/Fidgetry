// The 2D layer above the living painting: drifting leaves, petals, snow, embers, fireflies,
// birds, flickering lamps, stars and shooting stars, light rays, water rings and a cursor
// trail. Every position is in painting coordinates (0..1 across the artwork) so the effects
// stay pinned to the scene on any screen. Sprites are painted once and stamped with drawImage.

import { makeSprite, random } from './kit.js'

const TAU = Math.PI * 2

function paintSprite(kind, color) {
  const size = { leaf: 24, petal: 20, flake: 16, glow: 32, ember: 16, ink: 18, seed: 22, dot: 8, drop: 14, butterfly: 22, spark: 18 }[kind] ?? 16
  const sprite = makeSprite(size * 2, size * 2, c => {
    const w = size, h = size
    c.scale(2, 2) // painted at double size so big bursts stay crisp
    const cx = w / 2, cy = h / 2
    c.fillStyle = color; c.strokeStyle = color
    if (kind === 'leaf') {
      c.beginPath(); c.moveTo(cx, 2); c.quadraticCurveTo(w - 3, cy, cx, h - 2); c.quadraticCurveTo(3, cy, cx, 2); c.fill()
      c.globalAlpha = 0.35; c.strokeStyle = '#000'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(cx, 4); c.lineTo(cx, h - 4); c.stroke()
    } else if (kind === 'petal') {
      c.beginPath(); c.ellipse(cx, cy, w * 0.22, h * 0.4, 0.3, 0, TAU); c.fill()
      c.globalAlpha = 0.45; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx - 1.5, cy - 2, w * 0.08, h * 0.2, 0.3, 0, TAU); c.fill()
    } else if (kind === 'seed') {
      c.lineWidth = 0.8; c.globalAlpha = 0.85
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * w * 0.42, cy + Math.sin(a) * h * 0.42); c.stroke() }
      c.globalAlpha = 1; c.beginPath(); c.arc(cx, cy, 1.4, 0, TAU); c.fill()
    } else if (kind === 'ink') {
      c.beginPath()
      // a wet blot: a round body, uneven lobes and a few flecks
      c.arc(cx, cy, w * 0.26, 0, TAU)
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + (i % 3) * 0.2, r = w * (0.2 + ((i * 37) % 7) / 50), s = w * (0.07 + ((i * 23) % 5) / 60); c.moveTo(cx + Math.cos(a) * r + s, cy + Math.sin(a) * r); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, 0, TAU) }
      for (let i = 0; i < 4; i++) { const a = i * 1.9 + 0.5, x = cx + Math.cos(a) * w * 0.43, y = cy + Math.sin(a) * w * 0.43; c.moveTo(x + 0.7, y); c.arc(x, y, 0.7, 0, TAU) }
      c.fill()
    } else if (kind === 'drop') {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, color)
      c.strokeStyle = g; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, h); c.stroke()
    } else if (kind === 'butterfly') {
      c.beginPath(); c.ellipse(cx - 5, cy - 2, 5, 7, -0.5, 0, TAU); c.ellipse(cx + 5, cy - 2, 5, 7, 0.5, 0, TAU); c.fill()
      c.beginPath(); c.ellipse(cx - 4, cy + 5, 3, 4, 0.4, 0, TAU); c.ellipse(cx + 4, cy + 5, 3, 4, -0.4, 0, TAU); c.fill()
    } else if (kind === 'spark') {
      c.beginPath()
      for (let i = 0; i < 8; i++) { const r = i % 2 ? w * 0.1 : w * 0.48, a = (i / 8) * TAU - Math.PI / 2; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) }
      c.fill()
    } else {
      // glow, ember, flake, dot: soft round light
      const hard = kind === 'dot' ? 0.6 : kind === 'flake' ? 0.45 : kind === 'ember' ? 0.25 : 0.12
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, w / 2)
      g.addColorStop(0, '#fff'); g.addColorStop(hard, color); g.addColorStop(1, /^#[\da-f]{6}$/i.test(color) ? color + '00' : 'rgba(255,255,255,0)')
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, w / 2, 0, TAU); c.fill()
    }
  })
  return { canvas: sprite.canvas, width: size, height: size }
}

const LIGHT = new Set(['glow', 'ember', 'spark'])

function particles(spec, rng) {
  const { sprite = 'leaf', colors = ['#fff'], count = 30, area = [0, 0, 1, 1], size = [0.6, 1.2], vel = [0.01, 0.02], sway = 0.01, spin = 1, pointer = 'repel', twinkle = 0, blend } = spec
  const sprites = colors.map(color => paintSprite(sprite, color))
  const [x0, y0, x1, y1] = area
  const list = Array.from({ length: count }, () => ({
    u: x0 + rng() * (x1 - x0), v: y0 + rng() * (y1 - y0), du: 0, dv: 0,
    s: size[0] + rng() * (size[1] - size[0]), z: 0.4 + rng() * 0.6, phase: rng() * TAU, a: rng() * TAU,
    sprite: sprites[Math.floor(rng() * sprites.length)], spin: (rng() - 0.5) * 2 * spin,
  }))
  const composite = blend ?? (LIGHT.has(sprite) ? 'lighter' : 'source-over')
  return {
    update(dt, t, env) {
      const strength = 0.6 + env.wind * 0.8
      for (const p of list) {
        p.u += (vel[0] * strength * p.z + Math.sin(t * 0.9 + p.phase) * sway + p.du) * dt
        p.v += (vel[1] * p.z + Math.cos(t * 0.7 + p.phase) * sway * 0.5 + p.dv) * dt
        p.a += p.spin * dt * (0.6 + env.wind)
        if (env.pointer.active && pointer) {
          const dx = (p.u - env.pointer.u) * env.aspect, dy = p.v - env.pointer.v, d2 = dx * dx + dy * dy
          if (d2 < 0.02) {
            const d = Math.sqrt(d2) + 0.001, f = (1 - d / 0.1414) * (pointer === 'attract' ? -0.35 : 0.9) * (0.4 + env.pointer.speed * 2)
            p.du += (dx / d) * f * dt * 6; p.dv += (dy / d) * f * dt * 6
          }
        }
        for (const tap of env.taps ?? []) {
          const dx = (p.u - tap.u) * env.aspect, dy = p.v - tap.v, d = Math.hypot(dx, dy) + 0.001
          if (d < 0.45) { const f = (1 - d / 0.45) * 0.5; p.du += dx / d * f; p.dv += dy / d * f }
        }
        p.du *= Math.exp(-dt * 1.8); p.dv *= Math.exp(-dt * 1.8)
        const mx = 0.04, my = 0.04
        if (p.u > x1 + mx) p.u = x0 - mx; else if (p.u < x0 - mx) p.u = x1 + mx
        if (p.v > y1 + my) { p.v = y0 - my; p.u = x0 + rng() * (x1 - x0) } else if (p.v < y0 - my) { p.v = y1 + my; p.u = x0 + rng() * (x1 - x0) }
      }
    },
    render(c, t, box, quality) {
      c.globalCompositeOperation = composite
      const n = Math.ceil(list.length * quality), k = box.h / 900
      for (let i = 0; i < n; i++) {
        const p = list[i], sp = p.sprite, scale = p.s * (0.55 + p.z * 0.6) * k
        let alpha = 0.35 + p.z * 0.65
        if (twinkle) alpha *= 1 - twinkle + twinkle * (0.5 + 0.5 * Math.sin(t * 3 + p.phase * 5))
        const flip = sprite === 'leaf' || sprite === 'petal' ? Math.cos(t * 2.4 + p.phase) : 1
        const wing = sprite === 'butterfly' ? 0.25 + Math.abs(Math.sin(t * 12 + p.phase)) * 0.75 : 1
        c.globalAlpha = alpha
        c.setTransform(scale * flip * wing, 0, 0, scale, box.x + p.u * box.w, box.y + p.v * box.h)
        c.rotate(sprite === 'butterfly' || sprite === 'drop' ? 0 : p.a)
        c.drawImage(sp.canvas, -sp.width / 2, -sp.height / 2, sp.width, sp.height)
      }
    },
  }
}

function birds(spec, rng) {
  const { count = 5, color = 'rgba(20,20,30,.8)', area = [0, 0.05, 1, 0.4], speed = 0.03, size = 1 } = spec
  const flock = Array.from({ length: count }, (_, i) => ({ u: rng(), v: area[1] + rng() * (area[3] - area[1]), phase: rng() * TAU, s: (0.6 + rng() * 0.6) * size, rate: 5 + rng() * 3, lag: i }))
  return {
    update(dt, t) {
      for (const b of flock) {
        b.u += speed * (0.8 + b.s * 0.3) * dt
        b.v += Math.sin(t * 0.6 + b.phase) * 0.004 * dt
        if (b.u > area[2] + 0.05) { b.u = area[0] - 0.05 - rng() * 0.2; b.v = area[1] + rng() * (area[3] - area[1]) }
      }
    },
    render(c, t, box) {
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1
      c.setTransform(1, 0, 0, 1, 0, 0)
      c.strokeStyle = color; c.lineWidth = Math.max(1, box.h / 650); c.lineCap = 'round'; c.lineJoin = 'round'
      c.beginPath()
      for (const b of flock) {
        const x = box.x + b.u * box.w, y = box.y + b.v * box.h, w = 9 * b.s * box.h / 900, flap = Math.sin(t * b.rate + b.phase) * w * 0.55
        c.moveTo(x - w, y - flap); c.quadraticCurveTo(x - w * 0.4, y - w * 0.15, x, y + w * 0.12); c.quadraticCurveTo(x + w * 0.4, y - w * 0.15, x + w, y - flap)
      }
      c.stroke()
    },
  }
}

function lights(spec, rng) {
  const { points = [], color = '#ffcf7a', size = 1, flicker = 0.35, rate = 1 } = spec
  const sprite = paintSprite('glow', color)
  const list = points.map(([u, v, s = 1]) => ({ u, v, s, phase: rng() * TAU, f: 0.7 + rng() * 0.8 }))
  return {
    update() {},
    render(c, t, box, quality, env) {
      c.globalCompositeOperation = 'lighter'
      for (const l of list) {
        const n = Math.sin(t * 7.1 * l.f * rate + l.phase) * 0.5 + Math.sin(t * 2.3 * l.f * rate + l.phase * 2) * 0.5
        let a = 1 - flicker * (0.5 + 0.5 * n)
        if (env.pointer.active) {
          const d = Math.hypot((l.u - env.pointer.u) * env.aspect, l.v - env.pointer.v)
          a += Math.max(0, 1 - d / 0.12) * 0.6
        }
        const scale = (box.h / 900) * size * l.s * (2.4 + 0.3 * n)
        c.globalAlpha = Math.min(1, a * 0.85)
        c.setTransform(scale, 0, 0, scale, box.x + l.u * box.w, box.y + l.v * box.h)
        c.drawImage(sprite.canvas, -sprite.width / 2, -sprite.height / 2, sprite.width, sprite.height)
      }
    },
  }
}

function stars(spec, rng) {
  const { area = [0, 0, 1, 0.4], count = 60, color = '#fff', shooting = 0.08 } = spec
  const sprite = paintSprite('dot', color)
  const list = Array.from({ length: count }, () => ({ u: area[0] + rng() * (area[2] - area[0]), v: area[1] + rng() * (area[3] - area[1]), s: 0.3 + rng() * 0.7, phase: rng() * TAU, rate: 0.6 + rng() * 2 }))
  let streak = null, wait = 3
  return {
    update(dt) {
      wait -= dt
      if (!streak && wait < 0 && shooting) {
        streak = { u: area[0] + rng() * (area[2] - area[0]) * 0.7, v: area[1] + rng() * (area[3] - area[1]) * 0.5, life: 0, dir: 0.35 + rng() * 0.3 }
        wait = 1 / shooting * (0.5 + rng())
      }
      if (streak) { streak.life += dt; if (streak.life > 1.1) streak = null }
    },
    render(c, t, box, quality) {
      c.globalCompositeOperation = 'lighter'
      const n = Math.ceil(list.length * quality), k = box.h / 900
      for (let i = 0; i < n; i++) {
        const s = list[i]
        c.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.rate + s.phase)) ** 2
        const scale = s.s * k
        c.setTransform(scale, 0, 0, scale, box.x + s.u * box.w, box.y + s.v * box.h)
        c.drawImage(sprite.canvas, -4, -4, 8, 8)
      }
      if (streak) {
        const p = streak.life / 1.1, x = box.x + (streak.u + p * 0.25) * box.w, y = box.y + (streak.v + p * 0.25 * streak.dir) * box.h
        const len = 120 * k, dx = Math.cos(Math.atan(streak.dir)) * len, dy = Math.sin(Math.atan(streak.dir)) * len
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.sin(p * Math.PI)
        const g = c.createLinearGradient(x - dx, y - dy, x, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, color)
        c.strokeStyle = g; c.lineWidth = 1.6 * k + 0.4; c.beginPath(); c.moveTo(x - dx, y - dy); c.lineTo(x, y); c.stroke()
      }
    },
  }
}

function rays(spec, rng) {
  const { origin = [0.5, 0], color = 'rgba(255,230,170,.16)', count = 6, spread = 0.9, angle = Math.PI / 2, length = 1.1 } = spec
  const beams = Array.from({ length: count }, (_, i) => ({ a: angle + (i / (count - 1 || 1) - 0.5) * spread, w: 0.02 + rng() * 0.05, phase: rng() * TAU }))
  return {
    update() {},
    render(c, t, box) {
      c.globalCompositeOperation = 'lighter'; c.setTransform(1, 0, 0, 1, 0, 0)
      const ox = box.x + origin[0] * box.w, oy = box.y + origin[1] * box.h, len = length * box.h
      for (const b of beams) {
        const a = b.a + Math.sin(t * 0.13 + b.phase) * 0.05
        c.globalAlpha = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.5 + b.phase))
        const g = c.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len)
        g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)')
        c.fillStyle = g; c.beginPath(); c.moveTo(ox, oy)
        c.lineTo(ox + Math.cos(a - b.w) * len, oy + Math.sin(a - b.w) * len); c.lineTo(ox + Math.cos(a + b.w) * len, oy + Math.sin(a + b.w) * len); c.fill()
      }
    },
  }
}

// Rings on water: one appears wherever the cursor moves across (or taps) the water.
function ripples(spec) {
  const { area = [0, 0.6, 1, 1], color = 'rgba(255,255,255,.55)', rain = 0 } = spec
  const rings = []
  let gap = 0, rainClock = 0
  const inside = (u, v) => u > area[0] && u < area[2] && v > area[1] && v < area[3]
  return {
    update(dt, t, env, rng) {
      gap -= dt; rainClock -= dt
      const p = env.pointer
      if (p.active && inside(p.u, p.v) && (p.speed > 0.08 || p.pressed > 0.9) && gap < 0) { rings.push({ u: p.u, v: p.v, life: 0, s: 1 + p.speed }); gap = 0.12 }
      if (rain && rainClock < 0) { rings.push({ u: area[0] + rng() * (area[2] - area[0]), v: area[1] + rng() * (area[3] - area[1]), life: 0, s: 0.5 }); rainClock = 1 / rain }
      for (const r of rings) r.life += dt
      while (rings.length && rings[0].life > 1.8) rings.shift()
    },
    render(c, t, box) {
      c.globalCompositeOperation = 'lighter'; c.setTransform(1, 0, 0, 1, 0, 0)
      c.strokeStyle = color; c.lineWidth = Math.max(1, box.h / 800)
      for (const r of rings) {
        const p = r.life / 1.8, rad = (8 + p * 70 * r.s) * box.h / 900
        c.globalAlpha = (1 - p) ** 1.5
        c.beginPath(); c.ellipse(box.x + r.u * box.w, box.y + r.v * box.h, rad, rad * 0.32, 0, 0, TAU); c.stroke()
      }
    },
  }
}

function speedlines(spec, rng) {
  const { area = [0, 0, 1, 1], color = 'rgba(255,255,255,.5)', count = 24, speed = 0.9, angle = 0 } = spec
  const lines = Array.from({ length: count }, () => ({ u: rng(), v: area[1] + rng() * (area[3] - area[1]), l: 0.05 + rng() * 0.12, s: 0.6 + rng() * 0.8 }))
  return {
    update(dt, t, env) {
      for (const l of lines) {
        l.u -= speed * l.s * dt * (0.5 + env.wind)
        if (l.u < area[0] - l.l) { l.u = area[2] + rng() * 0.2; l.v = area[1] + rng() * (area[3] - area[1]) }
      }
    },
    render(c, t, box, quality) {
      c.globalCompositeOperation = 'lighter'; c.setTransform(1, 0, 0, 1, 0, 0)
      c.strokeStyle = color; c.lineWidth = Math.max(1, box.h / 900); c.lineCap = 'round'
      const n = Math.ceil(lines.length * quality), tan = Math.tan(angle)
      c.globalAlpha = 0.7; c.beginPath()
      for (let i = 0; i < n; i++) {
        const l = lines[i], x = box.x + l.u * box.w, y = box.y + l.v * box.h, len = l.l * box.w
        c.moveTo(x, y); c.lineTo(x + len, y + len * tan)
      }
      c.stroke()
    },
  }
}

// Sparks that pop out of the cursor as it moves: the "touch" of every hero.
function trail(spec) {
  const { sprite = 'spark', colors = ['#fff'], rate = 40, life = 1.1, size = 0.7, gravity = 0.02 } = spec
  const sprites = colors.map(color => paintSprite(sprite, color))
  const bits = []
  let budget = 0
  return {
    update(dt, t, env, rng) {
      const p = env.pointer
      budget += p.active ? (p.speed * rate + p.pressed * 20) * dt : 0
      while (budget >= 1 && bits.length < 80) {
        budget -= 1
        const a = rng() * TAU, s = 0.02 + rng() * 0.05
        bits.push({ u: p.u, v: p.v, du: Math.cos(a) * s, dv: Math.sin(a) * s - 0.02, life: 0, a, sp: sprites[Math.floor(rng() * sprites.length)], s: 0.5 + rng() })
      }
      if (budget > 1) budget = 0
      for (const b of bits) { b.life += dt; b.u += b.du * dt; b.v += b.dv * dt; b.dv += gravity * dt; b.a += dt * 2 }
      while (bits.length && bits[0].life > life) bits.shift()
    },
    render(c, t, box) {
      c.globalCompositeOperation = LIGHT.has(sprite) ? 'lighter' : 'source-over'
      const k = box.h / 900
      for (const b of bits) {
        const p = b.life / life, scale = size * b.s * k * (p < 0.15 ? p / 0.15 : 1 - (p - 0.15) * 0.8)
        c.globalAlpha = 1 - p
        c.setTransform(scale, 0, 0, scale, box.x + b.u * box.w, box.y + b.v * box.h); c.rotate(b.a)
        c.drawImage(b.sp.canvas, -b.sp.width / 2, -b.sp.height / 2, b.sp.width, b.sp.height)
      }
    },
  }
}

// What a tap throws into the scene. `form` decides how it moves:
// burst flies out, fall drops from above the point, column rises, splat sticks and runs,
// rocket climbs from the point and opens at the top.
function burst(spec, rng) {
  const { form = 'burst', sprite = 'leaf', colors = ['#fff'], count = 26, size = 1, life = 3.4 } = spec
  const sprites = colors.map(color => paintSprite(sprite, color)), light = LIGHT.has(sprite), bits = []
  const add = (u, v, du, dv, more = {}) => { if (bits.length > 320) bits.shift(); bits.push({ u, v, du, dv, age: 0, life: life * (0.6 + rng() * 0.5), s: size * (0.6 + rng() * 0.9), a: rng() * TAU, spin: (rng() - 0.5) * 6, phase: rng() * TAU, g: 0.1, drag: 1.5, sp: sprites[Math.floor(rng() * sprites.length)], ...more }) }
  function open(u, v, power = 1) { for (let i = 0; i < count; i++) { const a = rng() * TAU, s = (0.12 + rng() * 0.42) * power; add(u, v, Math.cos(a) * s, Math.sin(a) * s - 0.08) } }
  function fire(u, v) {
    if (form === 'fall') for (let i = 0; i < count; i++) add(u + (rng() - 0.5) * 0.3, v - rng() * 0.2, (rng() - 0.5) * 0.16, rng() * 0.1 - 0.05, { g: 0.16, drag: 0.9, life: life * (0.8 + rng() * 0.7) })
    else if (form === 'column') for (let i = 0; i < count; i++) add(u + (rng() - 0.5) * 0.08, v + rng() * 0.12, (rng() - 0.5) * 0.05, -0.1 - rng() * 0.45, { g: -0.05, drag: 0.7 })
    else if (form === 'splat') {
      for (let i = 0; i < 9; i++) { const a = rng() * TAU, r = rng() * 0.035; add(u + Math.cos(a) * r / 1.7, v + Math.sin(a) * r, 0, 0.004 + rng() * 0.012, { s: size * (1.6 + rng() * 2.4), g: 0, spin: 0, drag: 0 }) }
      open(u, v, 0.8)
    } else if (form === 'rocket') add(u, v, (rng() - 0.5) * 0.06, -0.62, { g: 0.2, drag: 0.2, s: size * 1.8, life: 1.15, rocket: true })
    else open(u, v)
  }
  return {
    update(dt, t, env) {
      for (const tap of env.taps ?? []) fire(tap.u, tap.v)
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]; b.age += dt
        if (b.age > b.life) { bits.splice(i, 1); if (b.rocket) open(b.u, b.v, 0.8); continue }
        b.dv += b.g * dt; b.du *= Math.exp(-b.drag * dt); b.dv *= Math.exp(-b.drag * dt * 0.8)
        b.u += (b.du / env.aspect + (b.drag ? Math.sin(b.age * 2.4 + b.phase) * 0.02 : 0)) * dt; b.v += b.dv * dt; b.a += b.spin * dt
      }
    },
    render(c, t, box) {
      c.globalCompositeOperation = light ? 'lighter' : 'source-over'
      const k = box.h / 900 * 1.5
      for (const b of bits) {
        const p = b.age / b.life, scale = b.s * k * Math.min(1, b.age * 12), flip = sprite === 'leaf' || sprite === 'petal' ? Math.cos(b.age * 4 + b.phase) : sprite === 'butterfly' ? 0.3 + Math.abs(Math.sin(b.age * 14 + b.phase)) * 0.7 : 1
        c.globalAlpha = Math.min(1, (1 - p) * 2.2) * (light ? 0.6 + 0.4 * Math.sin(t * 9 + b.phase) : 1)
        c.setTransform(scale * flip, 0, 0, scale, box.x + b.u * box.w, box.y + b.v * box.h); c.rotate(sprite === 'butterfly' ? 0 : b.a)
        c.drawImage(b.sp.canvas, -b.sp.width / 2, -b.sp.height / 2, b.sp.width, b.sp.height)
      }
    },
  }
}

const makers = { burst, particles, birds, lights, stars, rays, ripples, speedlines, trail }

export function createEffects(specs = [], seed = 7) {
  const rng = random(seed)
  const layers = specs.map(spec => makers[spec.kind](spec, rng))
  return {
    update(dt, t, env) { for (const layer of layers) layer.update(dt, t, env, rng) },
    render(context, t, box, quality, env) {
      for (const layer of layers) layer.render(context, t, box, quality, env)
      context.setTransform(1, 0, 0, 1, 0, 0); context.globalAlpha = 1; context.globalCompositeOperation = 'source-over'
    },
  }
}
