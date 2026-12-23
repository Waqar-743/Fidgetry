import { createDebris } from '../../../shared/stage-kit/stage.js'
import rig from './rig.json'

// The branch is an instrument: where you hit it sets the note, how it bends is up to the wood.
const NOTES = [146.8, 164.8, 196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3]
const SONGS = [[7, 4, 5, 2, 4, 0, 2, 1], [0, 0, 5, 4, 0, 0, 7, 9], [9, 7, 9, 5, 4, 2, 4, 0]]
let audio = null
function pluck(note, level = 0.22) {
  try {
    audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume()
    const now = audio.currentTime, out = audio.createGain(), filter = audio.createBiquadFilter()
    filter.type = 'lowpass'; filter.frequency.setValueAtTime(3200, now); filter.frequency.exponentialRampToValueAtTime(420, now + 0.7)
    out.gain.setValueAtTime(level, now); out.gain.exponentialRampToValueAtTime(0.0001, now + 1.5); filter.connect(out).connect(audio.destination)
    for (const [ratio, type, gain] of [[1, 'triangle', 1], [2.002, 'sine', 0.35], [3.01, 'sine', 0.12]]) { const o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.value = NOTES[note] * ratio; g.gain.value = gain; o.connect(g).connect(filter); o.start(now); o.stop(now + 1.6) }
  } catch { /* no sound device: the branch still bends */ }
}

function play(stage) {
  const { layers, pointer, spring, clamp } = stage
  const { bough, figure } = layers, root = [1, bough.home.y + bough.h * 0.45]
  const bend = spring(46, 2.4), balance = spring(20, 1.7), notes = []
  const names = [1, 2, 3, 4, 5, 6].map(i => `leaf-${i}`), leaves = names.map((name, i) => ({ layer: layers[name], i }))
  const debris = createDebris(stage, names, { gravity: 0.13, drag: 0.8, sway: 0.09, life: 8, floor: 1.05, limit: 90 })
  let song = null, beat = 0, clock = 0, quiet = false, plucks = 0

  function hit(u, power = 1) {
    const note = clamp(Math.floor((1 - (u - 0.34) / 0.66) * NOTES.length), 0, NOTES.length - 1)
    strike(note, power, u)
  }
  function strike(note, power, u = 0.95 - note / NOTES.length * 0.58) {
    if (!quiet) pluck(note, 0.12 + power * 0.1)
    bend.kick(-power * (0.55 + (1 - u) * 0.9)); balance.kick((u < 0.7 ? -1 : 1) * power * 0.9); plucks++
    const v = root[1] - 0.02
    for (let i = 0; i < 5 + power * 5; i++) debris.add(u + (Math.random() - 0.5) * 0.12, v - Math.random() * 0.06, (Math.random() - 0.5) * 0.5, -0.15 - Math.random() * 0.4, 0.7 + Math.random() * 0.7)
    notes.push({ u, v, age: 0 }); if (notes.length > 12) notes.shift()
    stage.emit('pluck', plucks)
  }
  return {
    update(dt, t) {
      if (song) { clock -= dt; if (clock <= 0) { strike(song[beat % 8], 0.55); clock = beat % 8 === 7 ? 0.62 : 0.31; if (++beat >= 16) { song = null; stage.emit('stop') } } }
      if (pointer.active && Math.abs(pointer.v - root[1]) < 0.08 && pointer.u > 0.36 && pointer.speed > 0.4) bend.kick(dt * -3)
      const a = bend.step(dt) * 0.115 + Math.sin(t * 0.8) * 0.006
      bough.turn = a; bough.bend = [0, bend.value * 0.02]
      // Arms out, weight over the foot. They tip further the harder you play.
      const tilt = balance.step(dt) * 0.13 + Math.sin(t * 1.3) * 0.014 + (pointer.active ? pointer.x * 0.02 : 0)
      stage.swing(figure, root, a, -a + tilt); figure.bend = [balance.value * 0.012, 0]
      for (const { layer, i } of leaves) { layer.dx = Math.sin(t * 0.4 + i * 2) * 0.03; layer.dy = Math.sin(t * 0.6 + i) * 0.03; layer.turn = Math.sin(t * 0.7 + i * 3) * 0.6; layer.sx = 0.65 + 0.35 * Math.sin(t * 1.1 + i) }
      debris.update(dt)
      for (const n of notes) n.age += dt
      while (notes.length && notes[0].age > 1) notes.shift()
      stage.plate.glow = [0.75, 0.9, 0.45, 0.05 + Math.min(0.22, Math.abs(bend.value) * 0.22)]; stage.plate.dim = 1 + Math.min(0.5, Math.abs(bend.value) * 0.4)
    },
    draw(c) {
      const k = stage.unit()
      debris.draw(c)
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#ff4a45'
      for (const n of notes) { c.globalAlpha = (1 - n.age) ** 2; c.lineWidth = k * 0.004 * (1 - n.age); c.beginPath(); c.ellipse(stage.x(n.u), stage.y(n.v), k * n.age * 0.34, k * n.age * 0.1, 0, 0, 7); c.stroke() }
      c.globalAlpha = 1
    },
    tap(u) { hit(u, 1) },
    act(kind, value) {
      if (kind === 'song') { song = SONGS[value]; beat = 0; clock = 0; stage.wake(7) }
      else if (kind === 'stop') song = null
      else if (kind === 'quiet') quiet = value
      else strike(4, 1)
    },
    state: () => ({ plucks, playing: Boolean(song), bend: bend.value }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.86, focusY: 0.6, portraitFocusX: 0.72, portraitHeight: 0.62 },
  plate: { glowColor: [1, 0.12, 0.1] },
  layers: { bough: { depth: 0.5 }, figure: { depth: 0.5, sway: [0.014, 8, 2.8, 0], anchor: [0.36, 0.2, 1.1, 0] }, ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => [`leaf-${i}`, { depth: 1.4 }])) },
}
