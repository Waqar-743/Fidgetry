import rig from './rig.json'

// The moon is the only lamp in the scene, and you can pick it up.
function play(stage) {
  const { layers, plate, points, pointer, clamp } = stage
  const { moon, ridge, crag, figure } = layers
  const at = { u: points.moon[0], v: points.moon[1], du: 0, dv: 0 }, shots = []
  const radius = moon.h * 0.485
  let grip = null, goal = null, dark = false, drops = 0

  const inside = (u, v) => stage.distance(u, v, [at.u, at.v]) < radius
  function shoot(u, v) { shots.push({ u, v, du: -0.55 - Math.random() * 0.3, dv: 0.22 + Math.random() * 0.12, age: 0 }) }
  return {
    update(dt, t) {
      if (!grip) {
        if (goal) { at.dv += ((goal[1] - at.v) * 5 - at.dv * 3.4) * dt; at.du += ((goal[0] - at.u) * 5 - at.du * 3.4) * dt; if (Math.hypot(goal[0] - at.u, goal[1] - at.v) < 0.004) goal = null }
        else { at.du *= Math.exp(-dt * 2.2); at.dv *= Math.exp(-dt * 2.2) }
        at.u += at.du * dt; at.v += at.dv * dt
        if (at.v > 1.08 || at.v < 0.2) { at.dv *= -0.35; at.v = clamp(at.v, 0.2, 1.08) }
        if (at.u > 1 || at.u < 0.4) { at.du *= -0.5; at.u = clamp(at.u, 0.4, 1) }
      }
      const float = grip ? 0 : Math.sin(t * 0.5) * 0.004
      moon.dx = at.u - points.moon[0]; moon.dy = at.v - points.moon[1] + float; moon.turn = moon.dx * 1.1
      const over = grip || (pointer.active && inside(pointer.u, pointer.v)) ? 1 : 0
      moon.add = [0.09 * over, 0.05 * over, 0.01 * over]
      // Low moons are red and give little; behind the ridge there is nothing but starlight.
      const h = clamp((1.02 - at.v) / 0.55, 0, 1), low = 1 - h
      moon.tint = [1, 1 - low * 0.35, 1 - low * 0.55]
      const side = clamp((at.u - 0.4) / 0.6, 0, 1), power = 0.27 + h * 0.84
      ridge.tint = [power * (1 + low * 0.2), power * (0.98 - low * 0.2) + low * 0.03, power * (0.95 - low * 0.2) + low * 0.14]
      crag.tint = [power * (0.7 + side * 0.35), power * (0.7 + side * 0.32) - low * 0.03, power * (0.7 + side * 0.3) + low * 0.08]
      figure.tint = [0.34 + h * 0.68, 0.34 + h * 0.66, 0.5 + h * 0.5]
      plate.glow = [at.u, at.v, 0.5, 0.12 + h * 0.3]; plate.glowColor = [1, 0.5 + h * 0.1, 0.14]; plate.dim = 1 + low * 0.8
      figure.bend = [clamp(pointer.active ? pointer.x * 0.006 : 0, -0.01, 0.01), 0]
      if (dark !== h < 0.1) { dark = h < 0.1; stage.emit('dark', dark); if (dark) { drops++; for (let i = 0; i < 3; i++) setTimeout(() => shoot(0.5 + Math.random() * 0.5, Math.random() * 0.25), i * 420) } }
      if (dark && Math.random() < dt * 0.5) shoot(0.4 + Math.random() * 0.7, Math.random() * 0.3)
      for (const s of shots) { s.age += dt; s.u += s.du * dt / stage.aspect; s.v += s.dv * dt }
      while (shots.length && shots[0].age > 0.9) shots.shift()
    },
    draw(c) {
      const k = stage.unit(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'
      for (const s of shots) {
        const fade = Math.sin(Math.min(1, s.age / 0.9) * Math.PI), x = stage.x(s.u), y = stage.y(s.v), tx = stage.x(s.u - s.du * 0.2), ty = stage.y(s.v - s.dv * 0.32)
        const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, `rgba(255,238,205,${fade})`); g.addColorStop(1, 'rgba(255,190,110,0)')
        c.strokeStyle = g; c.lineWidth = k * 0.0028; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke()
      }
    },
    tap(u, v) { if (inside(u, v) && v < 0.86) { grip = [u - at.u, v - at.v]; goal = null; at.du = at.dv = 0 } else shoot(u, v) },
    drag(u, v) {
      if (!grip) return
      const nu = clamp(u - grip[0], 0.4, 1), nv = clamp(v - grip[1], 0.2, 1.08)
      at.du = at.du * 0.6 + (nu - at.u) * 22 * 0.4; at.dv = at.dv * 0.6 + (nv - at.v) * 22 * 0.4; at.u = nu; at.v = nv
    },
    release() { grip = null },
    act() { stage.wake(5); goal = at.v > 0.7 ? [...points.moon] : [at.u, 1.06]; grip = null },
    state: () => ({ drops, dark, moon: [at.u, at.v] }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.85, focusY: 0.6, portraitFocusX: 0.76, portraitHeight: 0.56 },
  layers: {
    moon: { depth: 0.2 }, ridge: { depth: 0.6 }, crag: { depth: 1.3 },
    figure: { depth: 1.3, sway: [0.012, 9, 2.9, 0], anchor: [0.36, 0.3, 1.1, 0] },
  },
  effects: [{ kind: 'particles', sprite: 'glow', colors: ['#ff9a3d', '#ffc37a'], count: 26, area: [0.3, 0.3, 1, 1], size: [0.08, 0.24], vel: [-0.012, -0.03], sway: 0.02, twinkle: 0.7 }],
}
