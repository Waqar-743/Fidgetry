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
  const img = new Image()
  img.onload = resize
  img.src = './art/view.webp'
  function draw() {
    const portrait = W <= H,
      [a, b] = Array.from(
        controls.children,
        (l) => l.querySelector('input').value / 100,
      )
    c.globalAlpha = 1
    if (!img.naturalWidth) return
    const h = portrait ? H * 0.54 : H,
      w = portrait ? h * 1.776 : W * 1.04,
      x = portrait ? (W - w) * 0.8 : -0.02 * W,
      y = H - h
    if (portrait) {
      c.fillStyle = '#287cca'
      c.fillRect(0, 0, W, y + 1)
    }
    c.drawImage(img, x, y, w, h)
    if (portrait) {
      const haze = c.createLinearGradient(0, y, 0, y + h * 0.26)
      haze.addColorStop(0, '#287cca')
      haze.addColorStop(1, '#287cca00')
      c.fillStyle = haze
      c.fillRect(0, y, W, h * 0.26)
    }
    c.globalAlpha = 0.13
    c.fillStyle = 'white'
    for (let i = 0; i < 16; i++) {
      c.beginPath()
      c.ellipse(
        W * (0.28 + 0.14 * r(i) + 0.065 * sin(t * 0.17)),
        H * (0.13 + 0.03 * r(i + 45)),
        W * 0.055,
        1,
        -0.22,
        0,
        7,
      )
      c.fill()
    }
    c.globalAlpha = 1
    c.save()
    c.beginPath()
    c.rect(0, y + 0.17 * h, W, 0.49 * h)
    c.clip()
    c.translate(0, y + 0.66 * h)
    c.transform(1, 0, a * 0.025 * sin(t * 1.6), 1, 0, 0)
    c.drawImage(img, x, -0.66 * h, w, h)
    c.restore()
    for (let i = 0; i < 110; i++) {
      c.globalAlpha = Math.max(0, sin(t * 3 + i)) ** 6
      c.fillStyle = 'white'
      c.fillRect(x + w * 0.46 * r(i), y + h * (0.724 + 0.105 * r(i + 18)), 9, 2)
    }
    for (let i = 0; i < 27; i++) {
      let u = (r(i) + t * 0.09) % 1
      c.save()
      c.globalAlpha = sin(u * 3.14)
      c.translate(
        x + w * (0.72 - 0.6 * u * a - 0.27 * r(i + 90)),
        y + h * (0.44 + u * 0.38 + 0.036 * sin(i + t * 2)),
      )
      c.rotate(t * 3 + i)
      c.fillStyle = i % 2 ? '#60792b' : '#e8d159'
      c.beginPath()
      c.ellipse(0, 0, 5, 1.8, 0, 0, 7)
      c.fill()
      c.restore()
    }
    c.globalAlpha = b * 0.62
    const dusk = c.createLinearGradient(0, 0, 0, H)
    dusk.addColorStop(0, '#4e2473')
    dusk.addColorStop(0.68, '#ff853a')
    dusk.addColorStop(1, '#442018')
    c.fillStyle = dusk
    c.fillRect(0, 0, W, H)
    for (let i = 0; i < 950; i++) {
      let x = W * r(i),
        y = H * (1.03 - 0.09 * r(i + 17)),
        l = h * (0.02 + 0.14 * r(i + 4) ** 3) * 0.55
      let bend =
        l * (0.32 + a * (0.35 * sin(t * 2 + x * 0.011) + 0.2 * sin(t * 3 + i)))
      c.globalAlpha = 0.68
      c.fillStyle = i % 7 ? '#778326' : '#ffc953'
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x, y - l * 0.65, x + bend, y - l)
      c.quadraticCurveTo(x + 4, y - l * 0.65, x + 3, y)
      c.fill()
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
      img.onload = null
    },
  }
}
