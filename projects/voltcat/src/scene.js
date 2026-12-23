// The cat is always awake. Light follows your hand, and touching anything closes a circuit.
function play(stage) {
  const { plate, pointer, points, clamp } = stage
  const at = { u: points.eyes[0][0], v: points.eyes[0][1] + 0.1, power: 0.25 }, bolts = []
  let caught = 0, flash = 0

  function fork(a, b, spread) {
    let line = [a, b]
    for (let step = 0; step < 5; step++) {
      const next = [line[0]]
      for (let i = 1; i < line.length; i++) {
        const [p, q] = [line[i - 1], line[i]], push = (Math.random() - 0.5) * spread / (step + 1)
        next.push([(p[0] + q[0]) / 2 + (q[1] - p[1]) * push, (p[1] + q[1]) / 2 - (q[0] - p[0]) * push], q)
      }
      line = next
    }
    return line
  }
  function strike(u, v) {
    // Whichever eye is closer does the work.
    const eye = [...points.eyes].sort((a, b) => stage.distance(u, v, a) - stage.distance(u, v, b))[0]
    for (let i = 0; i < 3; i++) bolts.push({ line: fork(eye, [u, v], i ? 1.1 : 0.7), age: -i * 0.07, width: i ? 0.6 : 1 })
    const twig = [u + (Math.random() - 0.5) * 0.18, v + 0.08 + Math.random() * 0.1]
    bolts.push({ line: fork([u, v], twig, 1), age: -0.05, width: 0.5 })
    flash = 1; caught++
    stage.ring(u, Math.max(v, points.shore + 0.03), 1.6)
    stage.emit('caught', { count: caught, u, v })
  }
  return {
    update(dt, t) {
      const near = pointer.active
      const goal = near ? [pointer.u, pointer.v] : [points.eyes[0][0] + Math.sin(t * 0.5) * 0.08, points.eyes[0][1] + 0.14 + Math.cos(t * 0.37) * 0.1]
      const ease = 1 - Math.exp(-dt * 5)
      at.u += (goal[0] - at.u) * ease; at.v += (goal[1] - at.v) * ease
      at.power += ((near ? 1.15 + pointer.speed * 0.5 : 0.45) - at.power) * ease
      flash = Math.max(0, flash - dt * 2.6)
      const flicker = flash > 0 ? flash * (0.6 + 0.4 * Math.sin(t * 90)) : 0
      plate.lift = [at.u, at.v, 0.26, at.power + flicker * 1.4]
      plate.dim = 0.82 + flicker * 0.5
      plate.glow = [at.u, at.v, 0.2, 0.05 + clamp(pointer.speed, 0, 1) * 0.05 + flicker * 0.12]
      for (const b of bolts) b.age += dt
      while (bolts.length && bolts[0].age > 0.9) bolts.shift()
    },
    draw(c) {
      const k = stage.unit(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'
      for (const eye of points.eyes) {
        const x = stage.x(eye[0]), y = stage.y(eye[1]), r = k * (0.03 + flash * 0.09)
        const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(190,235,255,${0.25 + flash * 0.7})`); g.addColorStop(1, 'rgba(40,130,255,0)')
        c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
      }
      for (const b of bolts) {
        if (b.age < 0) continue
        const fade = (1 - b.age / 0.9) * (0.65 + 0.35 * Math.random())
        c.beginPath(); b.line.forEach(([u, v], i) => (i ? c.lineTo(stage.x(u), stage.y(v)) : c.moveTo(stage.x(u), stage.y(v))))
        for (const [width, color] of [[0.022, `rgba(30,110,255,${fade * 0.26})`], [0.008, `rgba(70,170,255,${fade * 0.75})`], [0.0032, `rgba(235,250,255,${fade})`]]) { c.strokeStyle = color; c.lineWidth = k * width * b.width; c.stroke() }
      }
    },
    tap: strike,
    act() { strike(0.12 + Math.random() * 0.5, points.shore - 0.1 + Math.random() * 0.25) },
    state: () => ({ caught }),
  }
}
const base = import.meta.env.BASE_URL
const look = (water, eyes, shore) => ({ points: { eyes, shore }, layers: [], water })
const wide = look([0, 0.72, 1, 1], [[0.689, 0.322], [0.764, 0.32]], 0.76), tall = look([0, 0.8, 1, 1], [[0.452, 0.585], [0.585, 0.581]], 0.84)
const effects = [{ kind: 'particles', sprite: 'drop', colors: ['#9fd4ff'], count: 70, area: [0, -0.1, 1, 1], size: [0.5, 1.5], vel: [-0.03, 1.1], sway: 0, spin: 0, pointer: null }]
export default {
  base, play, effects, rig: { width: 1920, height: 1056, ...wide }, art: { focusX: 0.86, focusY: 0.4 },
  plate: { water: wide.water, waterAmp: 0.0008, glowColor: [0.15, 0.45, 1] },
  film: 'film.mp4',
  tall: { rig: { width: 1056, height: 1920, ...tall }, art: { portraitHeight: 1, portraitFocusY: 0.45, portraitFocusX: 0.56 }, still: 'plate-tall.webp', film: 'film-tall.mp4', plate: { water: tall.water, waterAmp: 0.0008, glowColor: [0.15, 0.45, 1] } },
}
