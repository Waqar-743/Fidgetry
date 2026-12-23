import rig from './rig.json'
import { createDebris } from '../../../shared/stage-kit/stage.js'

// Shake the tree and it lets go of leaves. Some of them carry a word away.
function play(stage) {
  const { layers, pointer, spring, clamp } = stage
  const back = layers['canopy-back'], front = layers['canopy-front']
  const shake = spring(46, 3.2), lean = spring(14, 4), glow = spring(20, 5)
  const birds = ['bird-1', 'bird-2', 'bird-3'].map((name, i) => ({ layer: layers[name], away: 0, phase: i * 2.1, i }))
  const leaves = createDebris(stage, ['leaf-1', 'leaf-2', 'leaf-3', 'leaf-4', 'leaf-5', 'leaf-6'], { gravity: 0.16, drag: 0.9, sway: 0.07, life: 8, floor: 0.93, limit: 170 })
  const words = []
  let count = 0, drip = 1

  const inCanopy = (u, v) => u > 0.2 && v < 0.46
  function drop(n, u, v) {
    for (let i = 0; i < n; i++) {
      const spread = u === undefined ? [0.3 + Math.random() * 0.66, 0.12 + Math.random() * 0.3] : [u + (Math.random() - 0.5) * 0.3, v + (Math.random() - 0.5) * 0.14]
      leaves.add(spread[0], spread[1], (Math.random() - 0.5) * 0.24, -0.06 + Math.random() * 0.1, 1.2 + Math.random() * 1.5)
    }
    count += n; stage.emit('leaves', count)
  }
  function rattle(power, u, v) {
    shake.kick((Math.random() < 0.5 ? -1 : 1) * power); glow.kick(1.6)
    drop(Math.round(12 + power * 14), u, v)
    birds.forEach(bird => { if (!bird.away) bird.away = 0.001 })
  }
  return {
    update(dt, t) {
      lean.target = pointer.active ? pointer.x * 0.01 : 0
      const s = shake.step(dt) * 0.05 + lean.step(dt)
      front.bend = [s, Math.abs(s) * 0.25]; back.bend = [s * 0.6, 0]
      stage.plate.glow[3] = 0.12 + Math.sin(t * 0.5) * 0.04 + Math.max(0, glow.step(dt)) * 0.12
      drip -= dt
      if (drip < 0) { leaves.add(0.3 + Math.random() * 0.6, 0.4, 0, 0, 1); drip = 1.4 + Math.random() * 2 }
      for (const bird of birds) {
        // Birds beat their wings by squashing; startled ones leave and come back when it is quiet.
        if (bird.away) { bird.away += dt; if (bird.away > 14) bird.away = 0 }
        const out = bird.away ? (bird.away < 7 ? bird.away / 3.2 : Math.max(0, (14 - bird.away) / 7)) : 0
        bird.layer.dx = -out * 0.62 + Math.sin(t * 0.35 + bird.phase) * 0.02; bird.layer.dy = -out * (0.3 + bird.i * 0.07) + Math.sin(t * 0.7 + bird.phase) * 0.014
        bird.layer.sy = 0.72 + 0.34 * Math.sin(t * (bird.away ? 15 : 7.5) + bird.phase); bird.layer.alpha = clamp(1.6 - out, 0, 1)
      }
      leaves.update(dt)
      for (const word of words) { word.age += dt; word.v += (0.05 + 0.02 * Math.sin(word.age * 2)) * dt; word.u += Math.sin(word.age * 1.5) * 0.03 * dt - 0.012 * dt }
      while (words.length && words[0].age > 7) words.shift()
    },
    draw(c) {
      leaves.draw(c)
      const k = stage.unit()
      c.textAlign = 'center'; c.font = `400 ${Math.round(k * 0.036)}px 'Young Serif', serif`; c.fillStyle = '#f2ffd9'
      for (const word of words) {
        c.globalAlpha = clamp(word.age * 3, 0, 1) * clamp((7 - word.age) / 3, 0, 1)
        c.setTransform(1, 0, 0, 1, stage.x(word.u), stage.y(word.v)); c.rotate(Math.sin(word.age * 1.5) * 0.12); c.fillText(word.text, 0, 0)
      }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1
    },
    tap(u, v) { if (inCanopy(u, v)) rattle(1.6, u, v); else rattle(0.8) },
    act(text) { rattle(2.2); if (text) words.push({ text, u: 0.52 + Math.random() * 0.12, v: 0.4, age: 0 }) },
    state: () => ({ leaves: count }),
  }
}

const hidden = Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => [`leaf-${i}`, { hidden: true }]))
export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.78, focusY: 0.35, portraitFocusX: 0.74, portraitHeight: 0.6 },
  plate: { glow: [0.655, 0.58, 0.24, 0.12], glowColor: [0.7, 1, 0.45] },
  layers: {
    'canopy-back': { depth: 0.5, sway: [0.004, 5, 0.8, 1], anchor: [0.72, 0.2, -1, 0.1] },
    'canopy-front': { depth: 1, sway: [0.006, 7, 1.05, 0], anchor: [0.72, 0, -0.7, 0.7] },
    ...hidden,
  },
  effects: [
    { kind: 'rays', origin: [0.66, 0.56], color: 'rgba(210,255,150,.1)', count: 7, spread: 5.2, angle: 2.8, length: 0.6 },
    { kind: 'particles', sprite: 'glow', colors: ['#c9ff7a', '#8dffb0'], count: 30, area: [0, 0.55, 1, 1], size: [0.15, 0.4], vel: [0.004, -0.012], sway: 0.012, twinkle: 0.8, pointer: 'attract' },
  ],
}
