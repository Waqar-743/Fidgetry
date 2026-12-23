// Bad weather on request. Gusts push the film, the dust and the headline in the same direction.
function play(stage) {
  const { plate, pointer, points, clamp } = stage
  const grit = Array.from({ length: 120 }, (_, i) => ({ u: (i * 0.618) % 1 * 1.3 - 0.15, v: (i * 0.381) % 1, z: 0.3 + (i % 7) / 9, phase: i })), breath = []
  const puff = document.createElement('canvas'); puff.width = puff.height = 96
  { const c = puff.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48); g.addColorStop(0, 'rgba(255,252,246,.6)'); g.addColorStop(1, 'rgba(255,252,246,0)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96) }
  let gust = 0, way = -1, next = 1.4, gusts = 0, eyes = 0
  function exhale(n = 9) { for (let i = 0; i < n; i++) breath.push({ u: points.mask[0], v: points.mask[1], du: way * (0.03 + Math.random() * 0.05), dv: 0.01 + Math.random() * 0.02, size: 0.02, age: -i * 0.06 }) }
  function blow(from = 1) { way = from; gust = Math.min(1.6, gust + 1); gusts++; eyes = 1; stage.emit('gust', gusts) }
  return {
    update(dt, t) {
      gust *= Math.exp(-dt * 0.75); eyes = Math.max(0, eyes - dt * 0.6)
      stage.film?.setRate(0.7 + gust * 1.5)
      stage.root.style.setProperty('--gust', (gust * way).toFixed(3))
      next -= dt * (1 + gust); if (next < 0) { exhale(); next = 3.6 }
      for (const g of grit) {
        g.u += (way * (0.03 + gust * 1.5) * g.z + (pointer.active ? pointer.x * 0.02 : 0)) * dt; g.v += (0.012 + Math.sin(t * 2 + g.phase) * 0.02 * (1 + gust)) * dt
        if (g.u < -0.15) g.u = 1.15; if (g.u > 1.15) g.u = -0.15; if (g.v > 1.02) g.v = -0.02
      }
      for (const b of breath) { b.age += dt; if (b.age > 0) { b.u += (b.du + way * gust * 0.5) * dt; b.v += b.dv * dt; b.size += dt * 0.03 } }
      while (breath.length && breath[0].age > 2.2) breath.shift()
      plate.lift = pointer.active ? [pointer.u, pointer.v, 0.22, 0.12] : [0, 0, 0.1, 0]
      plate.dim = 1 - clamp(gust, 0, 1) * 0.1
    },
    draw(c, t) {
      const k = stage.unit(), lean = way * gust
      c.lineCap = 'round'
      for (const g of grit) {
        const long = k * (0.002 + Math.abs(lean) * 0.075 * g.z), x = stage.x(g.u), y = stage.y(g.v)
        c.globalAlpha = 0.2 + g.z * 0.35; c.strokeStyle = g.phase % 5 ? '#4b423c' : '#c05a2c'; c.lineWidth = k * 0.0022 * g.z * 1.4
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.sign(lean || 1) * long, y - long * 0.05); c.stroke()
      }
      for (const b of breath) { if (b.age < 0) continue; c.globalAlpha = Math.sin(Math.PI * Math.min(1, b.age / 2.2)) * 0.1; const r = b.size * k; c.drawImage(puff, stage.x(b.u) - r, stage.y(b.v) - r, r * 2, r * 2) }
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'
      const watch = 0.1 + eyes * 0.5 + 0.05 * Math.sin(t * 1.4)
      for (const [u, v] of points.lenses) { const x = stage.x(u), y = stage.y(v), r = k * (0.035 + eyes * 0.03), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,165,40,${watch})`); g.addColorStop(1, 'rgba(255,120,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) }
    },
    tap(u) { blow(u < points.mask[0] ? 1 : -1) },
    act(name, value) { if (name === 'dye') plate.dye = value ?? [1, 1, 1, 0]; else { stage.wake(4); blow(Math.random() < 0.5 ? 1 : -1) } },
    state: () => ({ gust, gusts }),
  }
}
const wide = { mask: [0.665, 0.215], lenses: [[0.657, 0.155], [0.695, 0.133]] }, tall = { mask: [0.5, 0.505], lenses: [[0.457, 0.474], [0.524, 0.469]] }
export default {
  base: import.meta.env.BASE_URL, play,
  rig: { width: 1920, height: 1056, layers: [], points: wide }, art: { focusX: 0.94, focusY: 0.4 }, film: 'film.mp4',
  plate: { dyeBox: [0.45, 0.17, 1, 1] },
  tall: { rig: { width: 1056, height: 1920, layers: [], points: tall }, art: { portraitHeight: 1, portraitFocusY: 0.45, portraitFocusX: 0.52 }, still: 'plate-tall.webp', film: 'film-tall.mp4', plate: { dyeBox: [0.1, 0.47, 1, 1] } },
}
