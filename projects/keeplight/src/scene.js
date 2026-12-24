import rig from './rig.json'

// The lamp follows the cursor. Whatever the beam rests on for a moment is found.
function play(stage) {
  const { points, pointer, spring, plate } = stage
  const lamp = points.lamp, aim = spring(26, 9, 2.75), power = spring(12, 5)
  const ships = [points.ship1, points.ship2, points.ship3].map((at, i) => ({ at, i, lit: 0, found: 0 }))
  let auto = 0, clock = 0, running = false, touched = false
  power.target = 1

  const angleTo = (u, v) => Math.atan2(v - lamp[1], (u - lamp[0]) * stage.aspect)
  const turnTo = angle => { aim.target = aim.value + ((angle - aim.value + Math.PI * 3) % (Math.PI * 2) - Math.PI) }
  return {
    update(dt, t) {
      if (auto > 0) {
        auto -= dt
        const next = ships.find(ship => !ship.found)
        if (next) turnTo(angleTo(...next.at)); else auto = 0
      } else if (pointer.active && Math.hypot((pointer.u - lamp[0]) * stage.aspect, pointer.v - lamp[1]) > 0.05) {
        turnTo(angleTo(pointer.u, pointer.v)); touched = true
      } else if (!touched) turnTo(2.45 + Math.sin(t * 0.5) * 0.75)
      const angle = aim.step(dt)
      plate.beam = [lamp[0], lamp[1], angle, 0.15]; plate.beamOn = Math.max(0, power.step(dt)) * (0.96 + 0.04 * Math.sin(t * 19))
      if (running) clock += dt
      for (const ship of ships) {
        const off = Math.abs((angleTo(...ship.at) - angle + Math.PI * 3) % (Math.PI * 2) - Math.PI)
        ship.lit = Math.max(0, Math.min(1, ship.lit + (off < 0.075 ? dt * 2.6 : -dt)))
        if (ship.found) ship.found += dt
        else if (ship.lit === 1 && touched | auto > 0) {
          ship.found = 0.001; running = true
          stage.emit('found', ship.i)
          if (ships.every(item => item.found)) { running = false; stage.emit('done', clock) }
        }
      }
    },
    draw(c, t) {
      const k = stage.unit(), x = stage.x(lamp[0]), y = stage.y(lamp[1]), a = plate.beam[2]
      c.globalCompositeOperation = 'lighter'
      const long = k * 1.7, g = c.createRadialGradient(x, y, 0, x, y, long)
      g.addColorStop(0, `rgba(255,190,105,${0.42 * plate.beamOn})`); g.addColorStop(0.35, `rgba(255,150,70,${0.13 * plate.beamOn})`); g.addColorStop(1, 'rgba(255,120,50,0)')
      c.fillStyle = g
      for (const w of [0.05, 0.1, 0.14]) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, long, a - w, a + w); c.closePath(); c.fill() }
      const halo = c.createRadialGradient(x, y, 0, x, y, k * 0.17); halo.addColorStop(0, 'rgba(255,232,190,.95)'); halo.addColorStop(0.12, 'rgba(255,170,80,.6)'); halo.addColorStop(1, 'rgba(255,110,40,0)')
      c.fillStyle = halo; c.beginPath(); c.arc(x, y, k * 0.17, 0, 7); c.fill()
      for (const ship of ships) {
        if (!ship.found) continue
        const sx = stage.x(ship.at[0]), sy = stage.y(ship.at[1])
        for (let i = 0; i < 2; i++) {
          const p = (t * 0.5 + i * 0.5) % 1
          c.globalAlpha = (1 - p) * 0.8; c.strokeStyle = '#ff7a33'; c.lineWidth = k * 0.003; c.beginPath(); c.ellipse(sx, sy, k * (0.02 + p * 0.07), k * (0.014 + p * 0.045), 0, 0, 7); c.stroke()
        }
        c.globalAlpha = 1; c.fillStyle = '#ffb27a'; c.beginPath(); c.arc(sx, sy, k * 0.005, 0, 7); c.fill()
      }
    },
    tap() { power.kick(5) },
    act(kind) {
      if (kind === 'reset') { ships.forEach(ship => { ship.lit = ship.found = 0 }); clock = 0; running = false; auto = 0; touched = false; return }
      auto = 9; touched = true; stage.wake(8)
    },
    state: () => ({ found: ships.filter(ship => ship.found).length }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play, lit: 'plate-lit.webp',
  art: { focusX: 0.8, focusY: 0.35, portraitFocusX: 0.86, portraitHeight: 0.6 },
  plate: { water: [0, 0.6, 0.72, 1], waterAmp: 0.0011 },
  effects: [
    { kind: 'particles', sprite: 'drop', colors: ['rgba(190,215,240,.5)'], count: 60, area: [0, 0, 1, 1], size: [0.5, 1.1], vel: [-0.05, 0.75], sway: 0, spin: 0, pointer: '' },
  ],
}
