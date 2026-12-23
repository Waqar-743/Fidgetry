import art from './rig.json'

const boatLayer = art.layers.find(layer => layer.file === 'boat.webp')
// The reflection is the same cut-out, upside down and softened, drawn under the boat.
const rig = { ...art, layers: [{ ...boatLayer, name: 'reflection', z: 0 }, ...art.layers] }
const PACE = { drift: 0.045, paddle: 0.11, hurry: 0.24 }

// Click the water and the boat comes over, at the pace you chose and not a bit faster.
function play(stage) {
  const { layers, points, pointer, spring, clamp } = stage
  const { boat, reflection } = layers, pine = layers['pine-front'], branch = spring(20, 3)
  const home = [boat.home.x + boat.pivot[0] * boat.w, boat.home.y + boat.pivot[1] * boat.h]
  const at = [...home], goal = [...home], roll = spring(18, 2.2)
  let pace = 'drift', face = 1, turn = 1, wake = 0, speed = 0, there = true
  const scaleAt = v => clamp(0.52 + (v - 0.7) * 2.7, 0.5, 1.25)
  const base = scaleAt(home[1])

  function call(u, v) {
    goal[0] = clamp(u, 0.12, 0.9); goal[1] = clamp(v, 0.72, 0.97); there = false
    const gap = goal[0] - at[0]
    if (Math.abs(gap) > 0.05) face = gap < 0 ? 1 : -1
    stage.ring(u, Math.max(0.7, v), 1); stage.emit('called')
  }
  return {
    update(dt, t) {
      const du = goal[0] - at[0], dv = goal[1] - at[1], far = Math.hypot(du * stage.aspect, dv)
      const wanted = Math.min(PACE[pace], far * 0.9)
      // Oars pull in strokes, so the speed swells and falls.
      speed += (wanted * (0.75 + 0.45 * Math.sin(t * 2.2)) - speed) * Math.min(1, dt * 2)
      if (far > 0.004) { at[0] += du * stage.aspect / far * speed * dt / stage.aspect; at[1] += dv / far * speed * dt }
      else if (!there) { there = true; roll.kick(0.25); stage.emit('arrived') }
      turn += (face - turn) * Math.min(1, dt * 2.6)
      const size = scaleAt(at[1]) / base, bob = Math.sin(t * 1.15) * 0.0035
      roll.step(dt)
      for (const layer of [boat, reflection]) { layer.dx = at[0] - home[0]; layer.dy = at[1] - home[1] + bob; layer.sx = size * (Math.abs(turn) < 0.12 ? 0.12 * Math.sign(turn || 1) : turn); layer.sy = size; layer.turn = Math.sin(t * 0.9) * 0.012 + roll.value * 0.2 }
      reflection.sy = -size * 0.72; reflection.dy += 0.004; reflection.turn *= -1
      wake -= dt
      if (wake < 0 && speed > 0.02) { stage.ring(at[0] + face * 0.09 * size, at[1], 0.25 + speed * 2); wake = 0.75 }
      const box = boat.home, lamp = [home[0] + (points.lantern[0] - home[0]) * boat.sx, home[1] + (points.lantern[1] - home[1]) * size]
      stage.lamp = [lamp[0] + boat.dx, lamp[1] + boat.dy, box]
      branch.target = pointer.active ? pointer.x * 0.02 : 0; pine.bend = [0, branch.step(dt)]
      stage.plate.glow[3] = 0.2 + Math.sin(t * 0.6) * 0.05
    },
    draw(c, t) {
      if (!stage.lamp) return
      const x = stage.x(stage.lamp[0]), y = stage.y(stage.lamp[1]), k = stage.unit() * (0.13 + 0.01 * Math.sin(t * 9) + 0.006 * Math.sin(t * 23))
      c.globalCompositeOperation = 'lighter'
      const g = c.createRadialGradient(x, y, 0, x, y, k); g.addColorStop(0, 'rgba(255,240,180,.9)'); g.addColorStop(0.18, 'rgba(255,190,80,.4)'); g.addColorStop(1, 'rgba(255,120,20,0)')
      c.fillStyle = g; c.beginPath(); c.arc(x, y, k, 0, 7); c.fill()
    },
    tap(u, v) { if (v > 0.66) call(u, v); else branch.kick(0.2) },
    act(kind) { if (PACE[kind]) { pace = kind; if (there) call(at[0] > 0.5 ? 0.22 : 0.74, 0.8 + Math.random() * 0.12) } },
    state: () => ({ boat: [...at], pace }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.62, focusY: 0.9, portraitFocusX: 0.76, portraitHeight: 0.56, portraitLift: 0.13 },
  plate: { water: [-0.1, 0.675, 1.1, 1], waterAmp: 0.0021, glow: [0.689, 0.368, 0.13, 0.2], glowColor: [1, 0.62, 0.2] },
  layers: { boat: {}, reflection: { alpha: 0.42, tint: [0.75, 0.32, 0.2], sway: [0.012, 9, 2.2, 0], anchor: [0.5, 1, 0, -1.2] }, 'pine-front': { depth: 1.4, sway: [0.007, 5, 0.9, 0], anchor: [1, 0.3, -1.1, 0] } },
  effects: [
    { kind: 'birds', count: 5, color: 'rgba(70,12,5,.85)', area: [0.1, 0.3, 0.9, 0.5], speed: 0.012, size: 0.9 },
    { kind: 'particles', sprite: 'ember', colors: ['#ffcf70'], count: 18, area: [0.1, 0.5, 1, 1], size: [0.25, 0.6], vel: [-0.004, -0.014], twinkle: 0.7 },
  ],
}
