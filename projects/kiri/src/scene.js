import rig from './rig.json'

// Drag to cut a ribbon of water. Fruit gets thrown into the air; cut it in half.
function play(stage) {
  const { layers, points, pointer, spring, clamp } = stage
  const { figure } = layers, lunge = spring(70, 8), tilt = spring(60, 8)
  const ribbon = [], drops = [], fruit = []
  const image = name => { const file = new Image(); file.src = `${stage.config.base}art/${name}.webp`; return file }
  const whole = image('yuzu-1'), beads = [1, 2, 4, 6].map(i => image(`droplet-${i}`))
  let cuts = 0, next = 2.2, idle = 1.5, drawing = false, last = null, sweep = 0
  const size = 0.13

  function splash(u, v, n, power = 1) {
    for (let i = 0; i < n && drops.length < 130; i++) {
      const a = Math.random() * 6.28, s = (0.1 + Math.random() * 0.4) * power
      drops.push({ u, v, du: Math.cos(a) * s / stage.aspect, dv: Math.sin(a) * s - 0.18 * power, r: 0.004 + Math.random() * 0.012, age: 0, image: beads[i % beads.length] })
    }
  }
  function cut(u, v, u0, v0) {
    ribbon.push({ u, v, age: 0, w: clamp(Math.hypot((u - u0) * stage.aspect, v - v0) * 6, 0.15, 1), gap: false })
    if (Math.random() < 0.5) splash(u, v, 1, 0.5)
    const slope = Math.atan2(v - v0, (u - u0) * stage.aspect)
    for (const item of fruit) {
      // Distance to the whole stroke, not its end: a fast slash covers a lot of ground between events.
      const dx = (u - u0) * stage.aspect, dy = v - v0, px = (item.u - u0) * stage.aspect, py = item.v - v0
      const along = clamp((px * dx + py * dy) / (dx * dx + dy * dy || 1), 0, 1)
      if (item.cut || Math.hypot(px - dx * along, py - dy * along) > size * 0.62) continue
      item.cut = 0.001; item.slope = slope; cuts++; splash(item.u, item.v, 26, 1.3); stage.emit('cut', cuts)
    }
  }
  function toss(u = 0.3 + Math.random() * 0.28) { fruit.push({ u, v: 1.1, du: (0.44 - u) * 0.25 + (Math.random() - 0.5) * 0.1, dv: -1.02 - Math.random() * 0.2, a: 0, spin: (Math.random() - 0.5) * 5, cut: 0 }) }
  return {
    update(dt, t) {
      idle -= dt; next -= dt
      if (next < 0) { toss(); if (Math.random() < 0.35) toss(); next = 1.8 + Math.random() * 1.6 }
      lunge.step(dt); tilt.target = pointer.active ? pointer.y * 0.05 : 0
      figure.dx = -lunge.value * 0.02 + Math.sin(t * 0.7) * 0.004; figure.dy = Math.sin(t * 1.1) * 0.012 + Math.abs(lunge.value) * -0.01; figure.turn = tilt.step(dt) - lunge.value * 0.05
      // Nobody dragging? He cuts one himself, from the tip of the blade.
      if (idle < 0 && !drawing) { sweep = 0.001; idle = 5.5; lunge.kick(5); last = null }
      if (sweep) {
        sweep += dt * 1.7
        const p = Math.min(1, sweep), a = 0.35 - p * 3.5, tip = [points.bladeTip[0] + figure.dx, points.bladeTip[1] + figure.dy]
        const u = tip[0] - 0.13 + Math.cos(a) * 0.19 * (0.8 + p * 0.4), v = tip[1] + 0.12 - Math.sin(a) * -0.3
        if (last) cut(u, v, ...last)
        last = [u, v]; if (p === 1) { sweep = 0; ribbon.push({ u, v, age: 0, w: 0, gap: true }) }
      }
      for (const p of ribbon) p.age += dt
      while (ribbon.length && ribbon[0].age > 0.85) ribbon.shift()
      for (const d of drops) { d.age += dt; d.dv += 0.95 * dt; d.u += d.du * dt; d.v += d.dv * dt }
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].age > 1.6 || drops[i].v > 1.1) drops.splice(i, 1)
      for (const f of fruit) { f.dv += 0.78 * dt; f.u += f.du * dt; f.v += f.dv * dt; f.a += f.spin * dt; if (f.cut) f.cut += dt }
      for (let i = fruit.length - 1; i >= 0; i--) if (fruit[i].v > 1.25) fruit.splice(i, 1)
    },
    draw(c, t) {
      const k = stage.unit()
      // The ribbon is one tapered shape: white water with a blue edge and a bright spine.
      for (const [width, color, shift] of [[0.05, 'rgba(120,190,255,.35)', 0.006], [0.034, 'rgba(235,250,255,.92)', 0], [0.01, '#fff', -0.004]]) {
        c.strokeStyle = color; c.lineCap = 'round'
        for (let i = 1; i < ribbon.length; i++) {
          const a = ribbon[i - 1], b = ribbon[i]
          if (a.gap || b.gap) continue
          const life = 1 - b.age / 0.85, ripple = Math.sin(i * 0.9 + t * 16) * 0.004 * (1 - life)
          c.lineWidth = Math.max(0.5, k * width * b.w * life * life * Math.min(1, (ribbon.length - i) / 5 + 0.25))
          c.beginPath(); c.moveTo(stage.x(a.u), stage.y(a.v + shift + ripple + a.age * a.age * 0.05)); c.lineTo(stage.x(b.u), stage.y(b.v + shift + ripple + b.age * b.age * 0.05)); c.stroke()
        }
      }
      if (whole.complete) for (const f of fruit) {
        const w = k * size, h = w * whole.naturalHeight / whole.naturalWidth
        if (!f.cut) { c.setTransform(1, 0, 0, 1, stage.x(f.u), stage.y(f.v)); c.rotate(f.a); c.drawImage(whole, -w / 2, -h / 2, w, h); continue }
        for (const side of [-1, 1]) {
          c.save(); c.setTransform(1, 0, 0, 1, stage.x(f.u), stage.y(f.v)); c.rotate(f.slope); c.translate(0, side * k * 0.16 * f.cut); c.rotate(side * f.cut * 1.6)
          c.beginPath(); c.rect(-w, side < 0 ? -w : 0, w * 2, w); c.clip(); c.rotate(f.a - f.slope); c.drawImage(whole, -w / 2, -h / 2, w, h); c.restore()
          c.save(); c.setTransform(1, 0, 0, 1, stage.x(f.u), stage.y(f.v)); c.rotate(f.slope); c.translate(0, side * k * 0.16 * f.cut); c.rotate(side * f.cut * 1.6)
          c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(0, 0, w * 0.4, w * 0.085, 0, 0, 7); c.fill(); c.fillStyle = '#ffd23c'; c.beginPath(); c.ellipse(0, 0, w * 0.33, w * 0.055, 0, 0, 7); c.fill(); c.restore()
        }
      }
      c.setTransform(1, 0, 0, 1, 0, 0)
      for (const d of drops) { if (!d.image.complete) continue; const s = d.r * k * 2.6; c.globalAlpha = clamp((1.6 - d.age) * 2, 0, 1); c.drawImage(d.image, stage.x(d.u) - s / 2, stage.y(d.v) - s / 2, s, s * 1.4) }
      c.globalAlpha = 1
    },
    tap(u, v) { drawing = true; last = [u, v]; sweep = 0; ribbon.push({ u, v, age: 0, w: 0.2, gap: true }); splash(u, v, 5, 0.6); lunge.kick(3) },
    drag(u, v) { if (!drawing) return; if (Math.hypot(u - last[0], v - last[1]) > 0.006) { cut(u, v, ...last); last = [u, v]; idle = 6 } },
    release() { drawing = false; last = null; if (ribbon.length) ribbon[ribbon.length - 1].gap = true },
    act() { toss(0.32); toss(0.44); toss(0.56); lunge.kick(4) },
    state: () => ({ cuts }),
  }
}

export default {
  base: import.meta.env.BASE_URL, film: 'film.mp4', rig, play,
  art: { focusX: 0.85, focusY: 0.3, portraitFocusX: 0.8, portraitHeight: 0.66 },
  plate: { glow: [0.718, 0.425, 0.24, 0.1], glowColor: [1, 0.7, 0.9] },
  layers: {
    figure: { depth: 1.1, sway: [0.007, 7, 2.4, 0], anchor: [0.35, 0.3, 1, 0.25] },
    ...Object.fromEntries(['can', 'yuzu-1', 'yuzu-2', 'yuzu-3', ...[1, 2, 3, 4, 5, 6].map(i => `droplet-${i}`)].map(name => [name, { hidden: true }])),
  },
  effects: [{ kind: 'particles', sprite: 'petal', colors: ['#ffd7ea', '#ffffff'], count: 16, area: [0, 0, 1, 1], size: [0.4, 0.9], vel: [-0.03, 0.03], sway: 0.02 }],
}
