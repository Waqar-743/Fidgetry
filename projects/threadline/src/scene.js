import rig from './rig.json'

// The courier hangs like a pendulum, watches the cursor and throws a thread at whatever you click.
function play(stage) {
  const { layers, points, pointer, spring, clamp } = stage
  const { body, head, visor, hand } = layers
  const swing = spring(9, 0.9), look = spring(60, 9), aim = spring(110, 9), flare = spring(40, 7)
  const shoulder = [hand.home.x + hand.pivot[0] * hand.w, hand.home.y + hand.pivot[1] * hand.h]
  const rest = Math.atan2(0.885 - shoulder[1], (0.452 - shoulder[0]) * stage.aspect)
  const threads = [], loose = []
  let hold = 0

  const around = ([u, v], [cu, cv], angle) => {
    const x = (u - cu) * stage.aspect, y = v - cv, c = Math.cos(angle), s = Math.sin(angle)
    return [cu + (x * c - y * s) / stage.aspect, cv + x * s + y * c]
  }
  const fingers = [0.452, 0.885]
  const wrist = () => around(around(fingers, shoulder, aim.value), points.cordTop, swing.value)
  function throwAt(u, v, id) {
    const from = around(shoulder, points.cordTop, swing.value)
    const wanted = Math.atan2(v - from[1], (u - from[0]) * stage.aspect) - swing.value
    aim.target = clamp(((wanted - rest + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -0.95, 1.15); hold = 1.1
    swing.kick((from[0] - u) * 0.55); flare.kick(14)
    const thread = { u, v, id, age: 0, wobble: 1 }
    if (id) { if (!threads.some(item => item.id === id)) threads.push(thread) } else { loose.push(thread); if (loose.length > 5) loose.shift() }
    stage.wake(3)
  }
  return {
    update(dt, t) {
      hold -= dt
      if (hold < 0) aim.target = Math.sin(t * 0.9) * 0.05
      swing.target = Math.sin(t * 0.55) * 0.012 + (pointer.active ? -pointer.x * 0.02 : 0)
      const angle = swing.step(dt), arm = aim.step(dt), warm = Math.max(0, flare.step(dt))
      stage.swing(body, points.cordTop, angle)
      stage.swing(hand, points.cordTop, angle, arm)
      const face = around(points.neck, points.cordTop, angle)
      look.target = pointer.active ? clamp((face[0] - pointer.u) * 0.75, -0.42, 0.42) * -1 : Math.sin(t * 0.4) * 0.12
      const nod = look.step(dt)
      stage.swing(head, points.cordTop, angle, nod)
      // The visor is painted on the head, so it turns around the neck.
      const centre = [visor.home.x + visor.w / 2, visor.home.y + visor.h / 2], now = around(around(centre, points.neck, nod), points.cordTop, angle)
      visor.dx = now[0] - centre[0]; visor.dy = now[1] - centre[1]; visor.turn = angle + nod
      const blink = Math.sin(t * 0.83) > 0.995 ? 0.1 : 1
      visor.sy = blink; visor.add = [0.35 + warm, 0.2 + warm * 0.6, 0]
      for (const list of [threads, loose]) for (const thread of list) { thread.age += dt; thread.wobble *= Math.exp(-dt * 2.4) }
      while (loose.length && loose[0].age > 4) loose.shift()
    },
    draw(c, t) {
      const from = wrist(), k = stage.unit()
      c.lineCap = 'round'
      for (const thread of [...threads, ...loose]) {
        const grow = clamp(thread.age / 0.16, 0, 1), fade = thread.id ? 1 : clamp(4 - thread.age, 0, 1)
        const u = from[0] + (thread.u - from[0]) * grow, v = from[1] + (thread.v - from[1]) * grow
        const sag = (0.045 * grow + Math.sin(t * 26) * 0.05 * thread.wobble) * (thread.id ? 1 : 0.5)
        const x0 = stage.x(from[0]), y0 = stage.y(from[1]), x1 = stage.x(u), y1 = stage.y(v), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag * k * 2
        c.globalCompositeOperation = 'lighter'
        for (const [width, color] of [[k * 0.011, 'rgba(255,150,30,.16)'], [k * 0.0036, 'rgba(255,186,74,.95)'], [k * 0.0012, '#fff6df']]) {
          c.globalAlpha = fade; c.lineWidth = width; c.strokeStyle = color; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke()
        }
        // A small packet runs along each finished thread.
        if (thread.id && grow === 1) {
          const p = (t * 0.45 + thread.u * 3) % 1, a = (1 - p) ** 2, b = 2 * (1 - p) * p, d = p * p
          c.fillStyle = '#fff'; c.beginPath(); c.arc(a * x0 + b * mx + d * x1, a * y0 + b * my + d * y1, k * 0.0055, 0, 7); c.fill()
        }
        if (!thread.id && grow === 1) {
          c.strokeStyle = 'rgba(255,196,90,.9)'; c.lineWidth = k * 0.002; c.beginPath()
          for (let i = 0; i < 6; i++) { const a = i * 1.05 + thread.u * 9, r = k * (0.012 + (i % 3) * 0.006); c.moveTo(x1, y1); c.lineTo(x1 + Math.cos(a) * r, y1 + Math.sin(a) * r) }
          c.stroke()
        }
      }
      c.globalAlpha = 1
    },
    tap(u, v) { throwAt(u, v); stage.emit('miss') },
    // act(id, x, y) comes from an app tile: tie it on, or cut it loose.
    act(id, x, y) {
      const at = threads.findIndex(thread => thread.id === id)
      if (at >= 0) { threads.splice(at, 1); return }
      const [left, top] = stage.place(0, 0), [right, bottom] = stage.place(1, 1)
      throwAt((x - left) / (right - left), (y - top) / (bottom - top), id)
    },
    layout() { threads.length = 0; stage.emit('cleared') },
    state: () => ({ threads: threads.length, look: look.value }),
  }
}

export default {
  base: import.meta.env.BASE_URL, rig, play,
  art: { focusX: 0.8, focusY: 0.1, portraitFocusX: 0.7, portraitHeight: 0.46, portraitLift: 0.25 },
  plate: { glow: [0.9, 0.02, 0.3, 0.12], glowColor: [0.7, 0.35, 1] },
  layers: { hand: { sway: [0.003, 4, 1.3, 0], anchor: [0.9, 0.1, -1, 0] }, body: { sway: [0.003, 5, 1.1, 0], anchor: [0.5, 0.2, 0, 1] }, head: {}, visor: {} },
  effects: [
    { kind: 'particles', sprite: 'dot', colors: ['#c7a2ff', '#ffbd66'], count: 34, area: [0.2, 0, 1, 1], size: [0.15, 0.5], vel: [-0.004, 0.012], sway: 0.008, twinkle: 0.6 },
  ],
}
