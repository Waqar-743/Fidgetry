import rig from './rig.json'

// The guard moves the sword away from the cursor, never towards it.
function play(stage) {
  const { layers, points, pointer, spring, clamp } = stage
  const arm = layers['sword-arm'], turn = spring(70, 9), lift = spring(120, 10), grass = spring(30, 4)
  const pivot = [arm.home.x + arm.pivot[0] * arm.w, arm.home.y + arm.pivot[1] * arm.h]
  let tries = 0, calm = 0, glint = 0, wasNear = false

  // Where a point of the sword is now that the arm has turned.
  function onArm([u, v]) {
    const x = (u - pivot[0]) * stage.aspect, y = v - pivot[1], c = Math.cos(turn.value), s = Math.sin(turn.value)
    return [pivot[0] + (x * c - y * s) / stage.aspect, pivot[1] + x * s + y * c]
  }
  function reach(u, v) {
    const a = onArm(points.hand), b = onArm(points.bladeTip)
    const ax = a[0] * stage.aspect, bx = b[0] * stage.aspect, px = u * stage.aspect
    const dx = bx - ax, dy = b[1] - a[1], along = clamp(((px - ax) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy), 0, 1)
    return { gap: Math.hypot(px - ax - dx * along, v - a[1] - dy * along), side: Math.sign(dx * (v - a[1]) - dy * (px - ax)) || 1 }
  }
  function dodge(side, power) {
    turn.target = clamp(turn.target - side * power, -0.62, 0.5)
    // Cornered? Whip the blade to the other end of its swing.
    if (Math.abs(turn.target) > 0.45) turn.target = -Math.sign(turn.target) * 0.3
    glint = 1; calm = 1.6
  }
  return {
    update(dt, t) {
      calm -= dt; glint = Math.max(0, glint - dt * 1.3)
      if (calm < 0) turn.target = Math.sin(t * 0.7) * 0.025
      if (pointer.active) {
        const { gap, side } = reach(pointer.u, pointer.v), near = gap < 0.085
        if (near && !wasNear) { dodge(side, 0.34); tries++; stage.emit('try', tries) }
        wasNear = near ? true : gap < 0.12 && wasNear
      }
      arm.turn = turn.step(dt); lift.step(dt); arm.dy = -lift.value * 0.02
      grass.target = pointer.active ? pointer.x * 0.02 : 0
      layers['grass-front'].bend = [grass.step(dt), 0]
      layers['grass-front'].sway[0] = 0.006 + stage.wind * 0.012
      stage.plate.glow[3] = 0.1 + Math.sin(t * 0.8) * 0.03 + glint * 0.12
    },
    draw(c, t) {
      if (!glint) return
      const a = onArm(points.hand), b = onArm(points.bladeTip), k = clamp((1 - glint) * 1.5 + 0.15, 0, 1), size = stage.unit() * 0.07 * Math.sin(glint * Math.PI)
      c.globalCompositeOperation = 'lighter'; c.translate(stage.x(a[0] + (b[0] - a[0]) * k), stage.y(a[1] + (b[1] - a[1]) * k)); c.rotate(0.4 + t * 0.2)
      for (const [w, h] of [[size, size * 0.05], [size * 0.05, size]]) {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, size); g.addColorStop(0, 'rgba(255,240,205,.95)'); g.addColorStop(1, 'rgba(255,190,90,0)')
        c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 7); c.fill()
      }
    },
    tap(u, v) {
      const { gap, side } = reach(u, v)
      if (gap < 0.16) { dodge(side, 0.5); lift.kick(9); tries++; stage.emit('try', tries) } else grass.kick((u - 0.5) * 0.6)
    },
    act() { dodge(Math.random() < 0.5 ? 1 : -1, 0.5); lift.kick(9); tries++; stage.emit('try', tries) },
    state: () => ({ tries, turn: turn.value }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play, wind: 0.5,
  art: { focusX: 0.72, focusY: 0.6, portraitFocusX: 0.71, portraitHeight: 0.62 },
  plate: { glow: [0.738, 0.25, 0.17, 0.1], glowColor: [1, 0.72, 0.36] },
  layers: {
    'sword-arm': { depth: 0.4 },
    figure: { depth: 0.4, sway: [0.007, 5, 1.1, 0], anchor: [0.5, 0.42, 0, 1.6] },
    'grass-front': { depth: 1.6, sway: [0.012, 14, 1.5, 0], anchor: [0.5, 1, 0, -1.1] },
  },
  effects: [
    { kind: 'particles', sprite: 'seed', colors: ['#ffd79a'], count: 22, area: [0.45, 0.45, 1, 1], size: [0.3, 0.7], vel: [-0.03, -0.012], sway: 0.012 },
    { kind: 'particles', sprite: 'ember', colors: ['#ffb14a', '#ff8a2a'], count: 16, area: [0.2, 0.4, 1, 1], size: [0.3, 0.7], vel: [-0.008, -0.025], twinkle: 0.7 },
  ],
}
