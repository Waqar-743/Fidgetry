// The slider drives the train: the film, the wind and everything it carries all answer to it.
let audio
function whistle() {
  try {
    audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume()
    const now = audio.currentTime, out = audio.createGain(), echo = audio.createDelay(1), back = audio.createGain()
    echo.delayTime.value = 0.31; back.gain.value = 0.34
    out.gain.setValueAtTime(0.0001, now); out.gain.exponentialRampToValueAtTime(0.05, now + 0.12); out.gain.setValueAtTime(0.05, now + 0.9); out.gain.exponentialRampToValueAtTime(0.0001, now + 1.7)
    out.connect(audio.destination); out.connect(echo).connect(back).connect(echo); back.connect(audio.destination)
    for (const hz of [311, 370, 466, 554]) { const o = audio.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(hz * 0.97, now); o.frequency.linearRampToValueAtTime(hz, now + 0.18); o.frequency.linearRampToValueAtTime(hz * 0.96, now + 1.7); o.connect(out); o.start(now); o.stop(now + 1.8) }
  } catch { /* no sound device: the lamps still flare */ }
}

function play(stage) {
  const { plate, pointer, points, clamp } = stage
  const box = stage.root.querySelector('.artbox'), stars = [], chaff = []
  let speed = 0.5, goal = 0.5, flare = 0, wishes = 0, travelled = 0

  function wish(u, v) { wishes++; stars.push({ u, v, du: 0.42 + Math.random() * 0.2, dv: 0.12 + Math.random() * 0.1, age: 0 }); stage.emit('wish', wishes) }
  return {
    update(dt, t) {
      speed += (goal - speed) * (1 - Math.exp(-dt * 1.1)); travelled += speed * dt
      stage.film?.setRate(0.35 + speed * 1.5); stage.wind = 0.2 + speed * 1.3
      flare = Math.max(0, flare - dt * 0.7)
      // Sleepers under the wheels. The faster it goes, the more you feel them.
      const knock = Math.max(0, Math.sin(travelled * 13)) ** 12 * speed
      box.style.transform = `translate(${(Math.sin(t * 3.1) * speed * 0.8).toFixed(2)}px, ${(knock * 2.2 + Math.sin(t * 9) * speed * 0.5).toFixed(2)}px)`
      plate.lift = [points.lamp[0], points.lamp[1], 0.3, 0.12 + 0.06 * Math.sin(t * 2.3) + flare * 0.8]
      plate.glow = pointer.active ? [pointer.u, pointer.v, 0.24, 0.07] : [points.moon[0], points.moon[1], 0.24, 0.1]
      for (const s of stars) { s.age += dt; s.u += s.du * dt / stage.aspect; s.v += s.dv * dt }
      while (stars.length && stars[0].age > 1.1) stars.shift()
      // Seeds and grass torn loose, thrown back along the train.
      if (Math.random() < dt * (4 + speed * 34) && chaff.length < 60) chaff.push({ u: points.vanish[0] + (Math.random() - 0.5) * 0.05, v: points.vanish[1] + Math.random() * 0.03, a: Math.PI * (0.62 + Math.random() * 0.34), d: 0.02, turn: Math.random() * 6, age: 0 })
      for (const p of chaff) { p.age += dt; p.d *= 1 + dt * (0.5 + speed * 2.1); p.turn += dt * 7 }
      for (let i = chaff.length; i--;) if (chaff[i].d > 1.1 || chaff[i].age > 7) chaff.splice(i, 1)
    },
    draw(c) {
      const k = stage.unit(); c.lineCap = 'round'
      for (const p of chaff) {
        const u = p.u + Math.cos(p.a) * p.d / stage.aspect, v = p.v + Math.sin(p.a) * p.d * 0.75, size = k * p.d * 0.011
        c.globalAlpha = clamp(p.d * 5, 0, 0.75); c.strokeStyle = '#d9d3a0'; c.lineWidth = Math.max(0.7, size * 0.35)
        const x = stage.x(u), y = stage.y(v); c.beginPath(); c.moveTo(x - Math.cos(p.turn) * size, y - Math.sin(p.turn) * size); c.lineTo(x + Math.cos(p.turn) * size, y + Math.sin(p.turn) * size); c.stroke()
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'
      for (const s of stars) {
        const fade = Math.sin(Math.min(1, s.age / 1.1) * Math.PI), x = stage.x(s.u), y = stage.y(s.v), tx = stage.x(s.u - s.du * 0.24 / stage.aspect), ty = stage.y(s.v - s.dv * 0.24)
        const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, `rgba(255,250,225,${fade})`); g.addColorStop(1, 'rgba(160,190,255,0)')
        c.strokeStyle = g; c.lineWidth = k * 0.0035; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke()
      }
    },
    tap(u, v) { if (v < points.horizon) wish(u, v) },
    act(name, value) {
      if (name === 'speed') goal = value
      else { whistle(); flare = 1; wish(0.08 + Math.random() * 0.3, 0.08 + Math.random() * 0.12) }
    },
    state: () => ({ speed, wishes }),
  }
}
const wide = { moon: [0.225, 0.13], lamp: [0.9, 0.2], vanish: [0.6, 0.66], horizon: 0.52 }, tall = { moon: [0.275, 0.535], lamp: [0.88, 0.63], vanish: [0.49, 0.79], horizon: 0.68 }
const plate = { glowColor: [0.6, 0.72, 1] }
export default {
  base: import.meta.env.BASE_URL, play, plate, wind: 0.8, filmRate: 1,
  rig: { width: 1920, height: 1056, layers: [], points: wide }, art: { focusX: 0.92, focusY: 0.3 }, film: 'film.mp4',
  effects: [{ kind: 'stars', count: 60, area: [0, 0, 0.62, 0.42], size: [0.3, 1] }],
  tall: { rig: { width: 1056, height: 1920, layers: [], points: tall }, art: { portraitHeight: 1, portraitFocusY: 0.45, portraitFocusX: 0.8 }, still: 'plate-tall.webp', film: 'film-tall.mp4', effects: [{ kind: 'stars', count: 60, area: [0, 0, 1, 0.5], size: [0.3, 1] }] },
}
