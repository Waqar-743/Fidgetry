// Hold anywhere and the engine climbs. Everything in the room is wired to the needle.
let sound
function engine() {
  if (sound !== undefined) return sound
  try {
    const audio = new AudioContext(), out = audio.createGain(), filter = audio.createBiquadFilter(), shape = audio.createWaveShaper()
    shape.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.6))
    out.gain.value = 0; filter.type = 'lowpass'; filter.Q.value = 3
    const parts = [[1, 'sawtooth', 0.5], [0.5, 'square', 0.4], [1.505, 'sawtooth', 0.22], [2.01, 'triangle', 0.25]].map(([ratio, type, level]) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = type; g.gain.value = level; o.connect(g).connect(shape); o.start(); return [o, ratio] })
    shape.connect(filter).connect(out).connect(audio.destination)
    sound = (rpm, load) => {
      if (audio.state === 'suspended' && load) audio.resume()
      const now = audio.currentTime, hz = 34 + rpm * 190
      for (const [o, ratio] of parts) o.frequency.setTargetAtTime(hz * ratio, now, 0.03)
      filter.frequency.setTargetAtTime(240 + rpm * 2100, now, 0.05)
      out.gain.setTargetAtTime(rpm < 0.02 && !load ? 0 : 0.025 + rpm * 0.05, now, 0.05)
    }
  } catch { sound = null }
  return sound
}

function play(stage) {
  const { plate, pointer, points, clamp } = stage
  const box = stage.root.querySelector('.artbox'), smoke = [], sparks = []
  let rpm = 0, held = false, until = 0, clock = 0, cut = 0, best = 0, bangs = 0, loud = false

  const puff = document.createElement('canvas'); puff.width = puff.height = 128
  { const c = puff.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128) }
  function backfire() {
    bangs++; stage.emit('bang', bangs)
    for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.05 + Math.random() * 0.5), s = 0.2 + Math.random() * 0.7; sparks.push({ u: points.pipe[0], v: points.pipe[1], du: Math.cos(a) * s, dv: Math.sin(a) * s, age: 0, life: 0.5 + Math.random() * 0.6 }) }
  }
  return {
    update(dt, t) {
      clock = t
      const load = held || t < until
      cut = Math.max(0, cut - dt)
      if (load && !cut) rpm += (1.08 - rpm) * dt * 1.5; else rpm -= rpm * dt * (cut ? 5 : 1.5)
      if (rpm > 0.985) { rpm = 0.95; cut = 0.07 } // the limiter bounces
      rpm = clamp(rpm, 0, 1); best = Math.max(best, rpm)
      if (load && !loud) loud = true
      if (loud) engine()?.(rpm, load)
      if (loud && !load && rpm < 0.02) loud = false
      stage.root.style.setProperty('--rpm', rpm.toFixed(3))
      const shake = rpm * rpm * 3.4
      box.style.transform = `translate(${(Math.sin(t * 71) * shake * 0.6).toFixed(2)}px, ${(Math.cos(t * 83) * shake * 0.5).toFixed(2)}px) scale(${(1 + rpm * 0.018).toFixed(4)})`
      stage.film?.setRate(0.8 + rpm * 1.6)
      plate.lift = pointer.active ? [pointer.u, pointer.v, 0.3, 0.45 + rpm * 0.5] : [points.lights[1][0], points.lights[1][1], 0.4, 0.15 + rpm * 0.6]
      plate.dim = 0.92 + rpm * 0.2
      if (Math.random() < dt * (3 + rpm * 60) && smoke.length < 70) { const wheel = points.wheels[Math.random() < 0.6 ? 1 : 0]; smoke.push({ u: wheel[0] + (Math.random() - 0.5) * 0.05, v: wheel[1] + 0.03, du: (Math.random() - 0.35) * (0.05 + rpm * 0.45), dv: -0.004 - Math.random() * 0.02 - rpm * 0.018, size: 0.05, age: 0, life: 2 + Math.random() * 2, power: 0.1 + rpm * 0.16 }) }
      for (const s of smoke) { s.age += dt; s.u += s.du * dt; s.v += s.dv * dt; s.du *= Math.exp(-dt * 0.9); s.size += dt * (0.05 + rpm * 0.09) }
      for (let i = smoke.length; i--;) if (smoke[i].age > smoke[i].life) smoke.splice(i, 1)
      for (const s of sparks) { s.age += dt; s.dv += dt * 1.4; s.u += s.du * dt / stage.aspect; s.v += s.dv * dt; if (s.v > points.floor && s.dv > 0) s.dv *= -0.4 }
      for (let i = sparks.length; i--;) if (sparks[i].age > sparks[i].life) sparks.splice(i, 1)
    },
    draw(c) {
      const k = stage.unit()
      for (const s of smoke) { c.globalAlpha = Math.sin(Math.PI * s.age / s.life) * s.power; const r = s.size * k; c.drawImage(puff, stage.x(s.u) - r, stage.y(s.v) - r * 0.42, r * 2, r * 0.84) }
      c.globalAlpha = 1; c.globalCompositeOperation = 'lighter'
      const flash = 0.12 + rpm * 0.75 + (rpm > 0.93 ? Math.sin(clock * 60) * 0.12 : 0)
      for (const [u, v] of points.lights) {
        const x = stage.x(u), y = stage.y(v), r = k * (0.07 + rpm * 0.22)
        let g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,248,232,${flash})`); g.addColorStop(0.25, `rgba(255,205,150,${flash * 0.35})`); g.addColorStop(1, 'rgba(255,140,60,0)')
        c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
        // The long thin streak a wide film lens leaves.
        const w = k * (0.1 + rpm * 1.1), h = k * 0.004; g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(255,170,90,0)'); g.addColorStop(0.5, `rgba(255,240,215,${flash * 0.8})`); g.addColorStop(1, 'rgba(255,170,90,0)')
        c.fillStyle = g; c.fillRect(x - w, y - h / 2, w * 2, h)
      }
      c.lineCap = 'round'
      for (const s of sparks) { c.strokeStyle = `rgba(255,${200 - s.age * 150 | 0},90,${1 - s.age / s.life})`; c.lineWidth = k * 0.0028; c.beginPath(); c.moveTo(stage.x(s.u), stage.y(s.v)); c.lineTo(stage.x(s.u - s.du * 0.03 / stage.aspect), stage.y(s.v - s.dv * 0.03)); c.stroke() }
    },
    tap() { held = true; engine()?.(rpm, true) },
    release() { if (held && rpm > 0.6) backfire(); held = false },
    act(name, value) {
      if (name === 'paint') { plate.dye = value ?? [1, 1, 1, 0]; return }
      if (name === 'hold') { held = true; engine()?.(rpm, true) }
      else if (name === 'let-go') { if (held && rpm > 0.6) backfire(); held = false }
      else { until = clock + 1.6; setTimeout(backfire, 1650) }
    },
    state: () => ({ rpm, best, bangs }),
  }
}
const wide = { lights: [[0.508, 0.536], [0.733, 0.538]], wheels: [[0.55, 0.69], [0.83, 0.66]], pipe: [0.97, 0.6], floor: 0.72 }
const tall = { lights: [[0.179, 0.638], [0.56, 0.64]], wheels: [[0.22, 0.71], [0.7, 0.7]], pipe: [0.92, 0.66], floor: 0.73 }
export default {
  base: import.meta.env.BASE_URL, play,
  rig: { width: 1920, height: 1056, layers: [], points: wide }, art: { focusX: 0.95, focusY: 0.5 }, film: 'film.mp4',
  tall: { rig: { width: 1056, height: 1920, layers: [], points: tall }, art: { portraitHeight: 1, portraitFocusY: 0.45, portraitFocusX: 0.42 }, still: 'plate-tall.webp', film: 'film-tall.mp4' },
}
