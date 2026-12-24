import rig from './rig.json'

// Rain bends around the cursor and breaks on the hat. Click the sky for lightning; crows object.
function play(stage) {
  const { layers, points, pointer, spring, clamp } = stage
  const { figure } = layers, tail = layers['cloak-tail'], gust = spring(12, 2.6), flash = { value: 0 }
  const crows = [1, 2, 3, 4].map(i => ({ layer: layers[`crow-${i}`], i, phase: i * 1.7, out: 0, flee: 0, dir: 1 }))
  const rain = Array.from({ length: stage.touch ? 190 : 340 }, () => ({ u: Math.random() * 1.3, v: Math.random() * 1.2, z: 0.35 + Math.random() * 0.65 }))
  const splashes = []
  let force = 2, bolt = null, strikes = 0
  const [brimA, brimB] = [points.hatBrimLeft, points.hatBrimRight]

  function strike(u) {
    flash.value = 1; strikes++
    const path = [[u, -0.02]]; let x = u, y = -0.02
    while (y < 0.52) { y += 0.025 + Math.random() * 0.04; x += (Math.random() - 0.5) * 0.045; path.push([x, y]) }
    const fork = path.slice(3, 9).map(([a, b], i) => [a + i * 0.014, b + i * 0.006])
    bolt = { path, fork, age: 0 }; gust.kick(1.4); crows.forEach(crow => { crow.flee = 1; crow.dir = crow.layer.home.x > u ? 1 : -1 })
    stage.emit('strike', strikes)
  }
  return {
    update(dt, t) {
      gust.target = (force - 2) * 0.35 + (pointer.active ? pointer.x * 0.25 : 0) + Math.sin(t * 0.4) * 0.15; gust.step(dt)
      const blow = 1 + force * 0.35 + gust.value
      tail.bend = [gust.value * 0.03, -Math.abs(gust.value) * 0.02]; tail.sway[0] = 0.012 + force * 0.007; tail.sway[2] = 2 + force * 0.9
      figure.bend = [gust.value * 0.006, 0]
      flash.value = Math.max(0, flash.value - dt * 1.9)
      const lit = flash.value * (0.65 + 0.35 * Math.sin(t * 55))
      stage.plate.dim = 1 + lit * 1.25; for (const layer of [figure, tail]) layer.tint = [1 + lit * 0.4, 1 + lit * 0.45, 1 + lit * 0.55]
      if (bolt) { bolt.age += dt; if (bolt.age > 0.45) bolt = null }
      for (const crow of crows) {
        const { layer } = crow, u = layer.home.x + layer.dx, v = layer.home.y + layer.dy
        if (pointer.active && stage.distance(pointer.u, pointer.v, [u, v]) < 0.13 && !crow.flee) { crow.flee = 1; crow.dir = pointer.u > u ? -1 : 1 }
        if (crow.flee) { crow.flee += dt; crow.out += dt * 0.42; if (crow.flee > 7) crow.flee = 0 } else crow.out += (0 - crow.out) * dt * 0.5
        layer.dx = crow.out * crow.dir + Math.sin(t * 0.5 + crow.phase) * 0.03; layer.dy = -crow.out * 0.35 + Math.sin(t * 0.9 + crow.phase) * 0.018
        layer.sy = 0.7 + 0.42 * Math.sin(t * (crow.flee ? 17 : 8) + crow.phase); layer.sx = crow.flee && crow.dir > 0 ? -1 : 1; layer.turn = Math.sin(t * 0.8 + crow.phase) * 0.12
      }
      const slant = 0.16 * blow
      for (const d of rain) {
        const fall = (1.25 + d.z * 1.1) * (0.85 + force * 0.12)
        d.v += fall * dt; d.u -= slant * d.z * dt * 1.6
        // The cursor is an umbrella: drops slide off a circle around it.
        if (pointer.active) {
          const x = (d.u - pointer.u) * stage.aspect, y = d.v - pointer.v, r = Math.hypot(x, y)
          if (r < 0.13) { d.u = pointer.u + x / r * 0.13 / stage.aspect; d.v = pointer.v + y / r * 0.13; if (Math.random() < 0.09) splashes.push({ u: d.u, v: d.v, age: 0, n: x / r }) }
        }
        const k = (d.u - brimA[0]) / (brimB[0] - brimA[0])
        if (d.z > 0.6 && k > 0 && k < 1) { const top = brimA[1] + (brimB[1] - brimA[1]) * k - Math.sin(k * Math.PI) * 0.07; if (d.v > top && d.v < top + 0.05) { splashes.push({ u: d.u, v: top, age: 0, n: k - 0.5 }); d.v = 1.3 } }
        if (d.v > 1.1) { if (d.v < 1.25 && Math.random() < 0.2) splashes.push({ u: d.u, v: 0.72 + Math.random() * 0.26, age: 0, n: 0 }); d.v = -0.1 - Math.random() * 0.1; d.u = Math.random() * 1.35 }
      }
      for (const s of splashes) s.age += dt
      while (splashes.length && (splashes[0].age > 0.32 || splashes.length > 160)) splashes.shift()
    },
    draw(c) {
      const k = stage.unit(), slant = 0.16 * (1 + force * 0.35 + gust.value)
      c.lineCap = 'round'
      for (const z of [0.55, 0.8, 1.01]) {
        c.beginPath(); c.globalAlpha = z * 0.42; c.lineWidth = Math.max(0.6, k * 0.0016 * z); c.strokeStyle = '#dfe9f0'
        for (const d of rain) if (d.z <= z && d.z > z - 0.25) { const x = stage.x(d.u), y = stage.y(d.v), len = k * 0.045 * d.z; c.moveTo(x, y); c.lineTo(x + slant * len * 1.4, y - len) }
        c.stroke()
      }
      c.globalAlpha = 0.7; c.lineWidth = Math.max(0.6, k * 0.0014); c.strokeStyle = '#eef5f9'; c.beginPath()
      for (const s of splashes) { const p = s.age / 0.32, x = stage.x(s.u), y = stage.y(s.v); for (const side of [-1, 0.3, 1]) { const dx = (side + s.n * 1.5) * k * 0.012, up = Math.sin(p * 3.1) * k * 0.012; c.moveTo(x + dx * p, y - up); c.lineTo(x + dx * (p + 0.25), y - up * 0.7) } }
      c.stroke()
      if (bolt) {
        c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'
        for (const [width, color] of [[0.022, 'rgba(150,190,255,.25)'], [0.005, '#fff']]) for (const line of [bolt.path, bolt.fork]) {
          c.globalAlpha = 1 - bolt.age / 0.45; c.lineWidth = k * width * (line === bolt.fork ? 0.5 : 1); c.strokeStyle = color; c.beginPath(); line.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](stage.x(u), stage.y(v))); c.stroke()
        }
      }
      c.globalAlpha = 1
    },
    tap(u) { strike(u) },
    act(kind, value) { if (kind === 'force') { force = value; gust.kick(0.5) } else strike(0.3 + Math.random() * 0.3) },
    state: () => ({ strikes, force, tip: clamp(gust.value, -2, 2) }),
  }
}

const crow = { depth: 0.8 }
export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.78, focusY: 0.2, portraitFocusX: 0.78, portraitHeight: 0.62 },
  layers: {
    'cloak-tail': { depth: 0.6, sway: [0.03, 7, 3.6, 0], anchor: [0.04, 0.3, 1, 0] },
    figure: { depth: 0.6, sway: [0.005, 9, 2.6, 0], anchor: [0.5, 0.2, 0, 1.2] },
    'crow-1': crow, 'crow-2': crow, 'crow-3': crow, 'crow-4': crow,
  },
}
