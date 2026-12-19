export default function scene(canvas, controls) {
  const c = canvas.getContext('2d'),
    { sin } = Math
  const r = (i) => Math.abs((sin(i * 317.59) * 4387) % 1)
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
    frame = 0,
    id,
    last,
    t = 0,
    ready = false,
    W,
    H
  let dx = 0,
    dy = 0
  function move(e) {
    if (!paused) {
      dx = e.clientX / W - 0.5
      dy = e.clientY / H - 0.5
    }
  }
  window.addEventListener('pointermove', move)
  function draw() {
    const portrait = W <= H,
      [a, b] = Array.from(
        controls.children,
        (l) => l.querySelector('input').value / 100,
      )
    c.globalAlpha = 1

    const X = W * 0.66,
      Y = H * (portrait ? 0.57 : 0.41)
    const sky = c.createRadialGradient(X, H * 0.83, 0, X, H * 0.83, H * 0.68)
    ;['#ff7c46', '#e83338', '#77262d', '#33252b', '#222328'].forEach((v, i) =>
      sky.addColorStop(i / 4, v),
    )
    c.fillStyle = sky
    c.fillRect(0, 0, W, H)
    c.fillStyle = '#ff714b'
    c.beginPath()
    c.arc(X, Y, H * 0.043, 0, 7)
    c.fill()
    for (let j = 0; j < 5; j++) {
      c.save()
      c.translate(dx * j * 7, dy * j * 4)
      const tone = ['#9a3035', '#6b232d', '#401e27', '#251921', '#12141a'][j]
      const ridge = new Path2D()
      ridge.moveTo(-60, H + 60)
      for (let x = -60; x < W + 65; x += 3) {
        let u = x / W,
          d = Math.abs(u - 0.66)
        let y =
          Y +
          H *
            (0.31 +
              j * 0.105 -
              d * (portrait ? 0.4 : u < 0.66 ? 0.19 : 0.79) -
              0.075 * Math.abs(sin(14 * u + j)) -
              0.038 * Math.abs(sin(44 * u + j)) -
              0.018 * r(x + j))
        ridge.lineTo(x, y)
        if (j >= 3) {
          let h = (0.014 + 0.105 * r(x * 2 + j) ** 4) * H * (j - 2)
          let tip = x + sin(t * 2 + x) * h * 0.012
          c.fillStyle = tone
          for (let k = 1; k <= 7; k++) {
            let l = (h * k) / 7
            c.beginPath()
            c.moveTo(tip, y - h + l * 0.42)
            c.lineTo(x - l * 0.16, y - h + l)
            c.lineTo(x + l * 0.16, y - h + l)
            c.fill()
          }
        }
      }
      ridge.lineTo(W + 65, H + 60)
      ridge.closePath()
      if (j < 3) {
        c.strokeStyle = '#ff5936'
        c.lineWidth = 4
        c.stroke(ridge)
      }
      c.fillStyle = tone
      c.fill(ridge)
      if (j < 4) {
        for (let k = 0; k < 5; k++) {
          c.save()
          c.translate(
            X + W * 0.42 * sin(0.18 * t + j + k),
            Y + H * (0.19 + j * 0.1 + 0.025 * k),
          )
          c.scale(W * 0.6, H * 0.105)
          let fog = c.createRadialGradient(0, 0, 0, 0, 0, 1)
          fog.addColorStop(0, '#ff493d')
          fog.addColorStop(1, '#ff382800')
          c.globalAlpha = 0.6 * a
          c.fillStyle = fog
          c.fillRect(-1, -1, 2, 2)
          c.restore()
        }
      }
      c.restore()
    }
    c.fillStyle = 'rgba(5,10,30,' + b * 0.65 + ')'
    c.fillRect(0, 0, W, H)
    for (let i = 0; i < 120; i++) {
      let u = (r(i) + t * 0.055) % 1
      c.globalAlpha = sin(u * 3.14)
      c.fillStyle = '#ff8250'
      c.fillRect(W * r(i + 99) + 15 * sin(i + t), H * (1 - u * 0.68), 2, 3)
    }

    ready = true
  }
  function resize() {
    W = canvas.clientWidth
    H = canvas.clientHeight
    let scale = Math.min(devicePixelRatio, 2)
    canvas.width = W * scale
    canvas.height = H * scale
    c.setTransform(scale, 0, 0, scale, 0, 0)
    draw()
  }
  function loop(now) {
    t += Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    draw()
    frame++
    id = requestAnimationFrame(loop)
  }
  function sync() {
    cancelAnimationFrame(id)
    last = 0
    if (!paused && !document.hidden) id = requestAnimationFrame(loop)
  }
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', sync)
  controls.addEventListener('input', draw)
  resize()
  sync()
  return {
    toggle() {
      paused = !paused
      sync()
      return paused
    },
    getState: () => ({ ready, paused, frame }),
    destroy() {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
      controls.removeEventListener('input', draw)
      window.removeEventListener('pointermove', move)
    },
  }
}
