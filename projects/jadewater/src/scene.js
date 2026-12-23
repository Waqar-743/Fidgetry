// Mist is the clock here. Steep longer and more of it comes down; your hand moves it aside.
function play(stage) {
  const { plate, pointer, clamp, points } = stage
  const cloud = document.createElement('canvas'); cloud.width = 512; cloud.height = 256
  const c0 = cloud.getContext('2d')
  // Several soft rounds make one torn-looking bank of mist.
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, x = 256 + Math.cos(a) * (30 + i * 5.6), y = 128 + Math.sin(a) * (10 + i * 1.7), r = 46 + (i * 37) % 44
    const g = c0.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(250,240,218,.2)'); g.addColorStop(1, 'rgba(250,240,218,0)'); c0.fillStyle = g; c0.fillRect(0, 0, 512, 256)
  }
  const banks = Array.from({ length: 22 }, (_, i) => ({ u: ((i * 0.618) % 1) * 1.4 - 0.2, v: points.mist[0] + ((i * 0.381) % 1) * (points.mist[1] - points.mist[0]), size: 0.22 + (i % 5) * 0.06, pace: 0.006 + (i % 4) * 0.004, du: 0, dv: 0, clear: 0, phase: i * 1.7 }))
  let mist = 0.55, goal = 0.55, drops = 0, warm = 0, warmGoal = 0
  function drop(u, v) { stage.ring(u, Math.max(v, points.shore + 0.02), 1.7); drops++; stage.emit('drop', drops) }
  return {
    update(dt, t) {
      mist += (goal - mist) * (1 - Math.exp(-dt * 0.9)); warm += (warmGoal - warm) * (1 - Math.exp(-dt * 0.9))
      plate.dim = 1 - warm * 0.12
      plate.glow = [points.sun[0], points.sun[1], 0.34 + warm * 0.4, 0.06 + warm * 0.2 + 0.02 * Math.sin(t * 0.6)]
      const hand = pointer.active
      for (const b of banks) {
        b.u += (b.pace * (1 + mist) + b.du) * dt; b.v += b.dv * dt; b.du *= Math.exp(-dt * 1.4); b.dv *= Math.exp(-dt * 1.4)
        const home = points.mist[0] + ((b.phase / 1.7 * 0.381) % 1) * (points.mist[1] - points.mist[0]); b.v += (home - b.v) * dt * 0.25
        if (hand) {
          const du = (b.u - pointer.u) * stage.aspect, dv = b.v - pointer.v, d = Math.hypot(du, dv) + 0.001
          if (d < 0.36) { const push = (1 - d / 0.36) * (0.1 + pointer.speed * 0.9) * dt; b.du += du / d * push; b.dv += dv / d * push * 0.6; b.clear = Math.min(1, b.clear + dt * (1 - d / 0.36) * 2.4) }
        }
        b.clear = Math.max(0, b.clear - dt * 0.22)
        if (b.u > 1.35) b.u = -0.35; if (b.u < -0.4) b.u = 1.3
      }
      if (hand && pointer.speed > 0.25 && pointer.v > points.shore && Math.random() < dt * 7) stage.ring(pointer.u, pointer.v, 0.7)
    },
    draw(c, t) {
      const k = stage.unit() * clamp(stage.aspect / 1.3, 0.5, 1)
      for (const b of banks) {
        const w = b.size * k * 3.4 * (1 + b.clear * 0.5), h = b.size * k * 1.1 * (1 + b.clear * 0.3)
        c.globalAlpha = clamp((mist * 1.05 + Math.sin(t * 0.3 + b.phase) * 0.08) * (1 - b.clear * 0.92), 0, 1)
        c.drawImage(cloud, stage.x(b.u) - w / 2, stage.y(b.v) - h / 2, w, h)
      }
      c.globalAlpha = 1
    },
    tap: drop,
    act(name, value) {
      if (name === 'steep') { goal = value[0]; warmGoal = value[1]; stage.wake(5) }
      drop(points.boat[0] - 0.05 + Math.random() * 0.1, points.boat[1])
    },
    state: () => ({ mist, drops }),
  }
}
const wide = { shore: 0.71, sun: [0.866, 0.075], mist: [0.28, 0.74], boat: [0.68, 0.87] }, tall = { shore: 0.8, sun: [0.815, 0.435], mist: [0.46, 0.82], boat: [0.55, 0.9] }
const plate = water => ({ water, waterAmp: 0.0009, glowColor: [1, 0.62, 0.2] })
const petals = area => [{ kind: 'particles', sprite: 'petal', colors: ['#fffaf0', '#fbe3d6'], count: 22, area, size: [0.22, 0.5], vel: [-0.03, 0.028], sway: 0.02, spin: 1.2 }]
export default {
  base: import.meta.env.BASE_URL, play, wind: 0.4, plate: plate([0.28, 0.71, 1, 1]), effects: petals([0.3, 0.3, 1, 1]),
  rig: { width: 1920, height: 1056, layers: [], points: wide }, art: { focusX: 0.94, focusY: 0.35 }, film: 'film.mp4',
  tall: { rig: { width: 1056, height: 1920, layers: [], points: tall }, art: { portraitHeight: 1, portraitFocusY: 0.45, portraitFocusX: 0.6, portraitLift: 0.055 }, still: 'plate-tall.webp', film: 'film-tall.mp4', plate: plate([0, 0.8, 1, 1]), effects: petals([0, 0.4, 1, 1]) },
}
