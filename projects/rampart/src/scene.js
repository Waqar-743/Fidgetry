import rig from './rig.json'

// Wander over the windows and people come home. Once enough are in, night falls.
// Tap the sea and the garrison answers.
const SEA = 0.82
function play(stage) {
  const { layers, plate, points, pointer, spring, clamp } = stage
  const rooms = points.windows.map(at => ({ at, on: 0, lit: false })), night = spring(1.6, 2.6)
  const ships = [layers['ship-a'], layers['ship-b']].map((layer, i) => ({ layer, i, off: 0, rock: spring(18, 1.6) }))
  const balls = [], drops = [], smoke = []
  const stars = Array.from({ length: 80 }, () => [Math.random(), Math.random() ** 1.5 * 0.55, Math.random() * 6]).filter(([u, v]) => !(u > 0.34 && v > 0.1))
  let shots = 0, asleep = false, queue = 0
  const count = () => rooms.filter(room => room.lit).length
  function light(room) { if (room.lit) return; room.lit = true; stage.emit('lit', count()) }
  function fire(u, v) {
    const from = points.gate[0] + (u < 0.5 ? -0.17 : 0.17), start = [from, 0.6]
    balls.push({ start, end: [u, v], age: 0, life: 0.75 }); shots++
    for (let i = 0; i < 9; i++) smoke.push({ u: start[0] + (Math.random() - 0.5) * 0.012, v: start[1], du: (u - from) * 0.12 + (Math.random() - 0.5) * 0.03, dv: -0.02 - Math.random() * 0.03, age: 0, s: 0.012 + Math.random() * 0.018 })
    stage.emit('shot', shots)
  }
  function splash(u, v) {
    stage.ring(u, v, 1.4)
    for (let i = 0; i < 26; i++) drops.push({ u, v, du: (Math.random() - 0.5) * 0.16, dv: -0.18 - Math.random() * 0.34, floor: v + Math.random() * 0.02, s: 0.002 + Math.random() * 0.004 })
    for (const ship of ships) { const x = ship.layer.home.x + ship.layer.dx + ship.layer.w / 2; if (Math.abs(x - u) < 0.2) ship.rock.kick((x > u ? 1 : -1) * 1.5) }
  }
  return {
    update(dt, t) {
      if (pointer.active) for (const room of rooms) if (stage.distance(pointer.u, pointer.v, room.at) < 0.055) light(room)
      if (queue > 0) { queue -= dt; if (Math.random() < dt * 9 || queue <= 0) { const dark = rooms.filter(room => !room.lit); if (dark.length) light(dark[Math.floor(Math.random() * dark.length)]) ; if (dark.length > 1 && queue <= 0) queue = 0.1 } }
      const want = count() >= 6; if (want !== asleep) { asleep = want; night.target = want ? 1 : 0; stage.emit('night', want) }
      const n = clamp(night.step(dt), 0, 1)
      plate.dim = 1 - n * 0.72
      const shade = [1 - n * 0.7, 1 - n * 0.63, 1 - n * 0.48]
      for (const layer of Object.values(layers)) layer.tint = shade
      layers['cloud-a'].alpha = layers['cloud-b'].alpha = 1 - n * 0.6
      for (const room of rooms) room.on += ((room.lit ? 1 : 0) - room.on) * Math.min(1, dt * 4)
      layers['cloud-a'].dx = Math.sin(t * 0.03) * 0.1; layers['cloud-b'].dx = Math.sin(t * 0.045 + 1) * 0.09
      for (const ship of ships) {
        ship.off += dt * (ship.i ? 0.006 : 0.004); const span = ship.i ? 0.36 : 0.2, from = ship.i ? 0.2 : -0.06
        ship.layer.dx = from + ((ship.off % (span * 2)) < span ? ship.off % span : span - ship.off % span)
        ship.layer.sx = (ship.off % (span * 2)) < span ? 1 : -1
        ship.layer.turn = ship.rock.step(dt) * 0.35 + Math.sin(t * 1.1 + ship.i * 2) * 0.022; ship.layer.dy = Math.sin(t * 0.9 + ship.i) * 0.003
      }
      for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.age += dt; if (b.age >= b.life) { splash(...b.end); balls.splice(i, 1) } }
      for (const d of drops) { d.dv += 0.9 * dt; d.u += d.du * dt; d.v += d.dv * dt }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].v > drops[i].floor && drops[i].dv > 0) drops.splice(i, 1)
      for (const s of smoke) { s.age += dt; s.u += s.du * dt; s.v += s.dv * dt; s.s += dt * 0.014 }
      while (smoke.length && smoke[0].age > 1.6) smoke.shift()
    },
    draw(c, t) {
      const k = stage.unit(), n = clamp(night.value, 0, 1)
      for (const s of smoke) { c.globalAlpha = (1 - s.age / 1.6) * 0.5; c.fillStyle = n > 0.5 ? '#7f8b96' : '#eef1f0'; c.beginPath(); c.arc(stage.x(s.u), stage.y(s.v), Math.max(0, s.s) * k, 0, 7); c.fill() }
      c.globalAlpha = 1; c.fillStyle = '#10181c'
      for (const b of balls) { const p = b.age / b.life; c.beginPath(); c.arc(stage.x(b.start[0] + (b.end[0] - b.start[0]) * p), stage.y(b.start[1] + (b.end[1] - b.start[1]) * p - Math.sin(p * Math.PI) * 0.16), k * 0.006, 0, 7); c.fill() }
      c.fillStyle = n > 0.5 ? '#b8d3da' : '#f0f8f7'
      for (const d of drops) { c.beginPath(); c.arc(stage.x(d.u), stage.y(d.v), d.s * k, 0, 7); c.fill() }
      c.globalCompositeOperation = 'lighter'
      if (n > 0.02) stars.forEach(([u, v, phase], i) => {
        c.globalAlpha = n * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + phase))); c.fillStyle = '#fff'; c.beginPath(); c.arc(stage.x(u), stage.y(v), k * (0.0008 + (i % 5) * 0.0003), 0, 7); c.fill()
      })
      rooms.forEach((room, i) => {
        if (room.on < 0.01) return
        const x = stage.x(room.at[0]), y = stage.y(room.at[1]), flick = 0.9 + 0.1 * Math.sin(t * 7 + i * 3), size = k * (0.035 + n * 0.045)
        const g = c.createRadialGradient(x, y, 0, x, y, size); g.addColorStop(0, 'rgba(255,196,92,.95)'); g.addColorStop(0.18, 'rgba(255,150,50,.5)'); g.addColorStop(1, 'rgba(255,120,30,0)')
        c.globalAlpha = room.on * flick * (0.45 + n * 0.55); c.fillStyle = g; c.fillRect(x - size, y - size, size * 2, size * 2)
        if (n > 0.1) { c.globalAlpha = room.on * n * 0.16; c.fillStyle = '#ffb04a'; for (let j = 0; j < 7; j++) { const w = k * (0.012 + 0.006 * Math.sin(t * 2 + j * 2 + i)); c.fillRect(x - w + Math.sin(t + j) * k * 0.003, stage.y(0.845 + j * 0.02), w * 2, k * 0.003) } }
      })
      c.globalAlpha = 1
    },
    tap(u, v) {
      if (v > SEA) return fire(u, v)
      const near = rooms.filter(room => !room.lit).sort((a, b) => stage.distance(u, v, a.at) - stage.distance(u, v, b.at))[0]
      if (near && u > 0.3) light(near)
    },
    act(kind) {
      if (kind === 'morning') { rooms.forEach(room => { room.lit = false }); queue = 0; stage.emit('lit', 0); return }
      queue = 1.4; stage.wake(6)
    },
    state: () => ({ lit: count(), shots, asleep }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.9, focusY: 0.6, portraitFocusX: 0.7, portraitHeight: 0.6 },
  plate: { water: [0, 0.825, 1, 1], waterAmp: 0.0022 },
  layers: { 'cloud-a': { depth: 0.2 }, 'cloud-b': { depth: 0.25 }, fortress: { depth: 0.5 }, 'ship-a': { depth: 0.8 }, 'ship-b': { depth: 1.1 } },
}
