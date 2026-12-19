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
    const h = portrait ? H * 0.72 : H,
      w = portrait ? h * 1.776 : W * 1.04,
      x = portrait ? (W - w) * 0.8 : -0.02 * W,
      y = H - h
    if (portrait) {
      c.fillStyle = '#032c38'
      c.fillRect(0, 0, W, y + 1)
    }
    c.drawImage(img, x, y, w, h)
    if (portrait) {
      const haze = c.createLinearGradient(0, y, 0, y + h * 0.26)
      haze.addColorStop(0, '#032c38')
      haze.addColorStop(1, '#032c3800')
      c.fillStyle = haze
      c.fillRect(0, y, W, h * 0.26)
    }

    const X = x + 0.716 * w,
      Y = y + 0.602 * h
    c.save()
    c.translate(X, Y)
    c.rotate(0.08 * sin(t * 0.5))
    const light = c.createRadialGradient(0, 0, 0, 0, 0, h * 0.72)
    light.addColorStop(0, '#fffbb8')
    light.addColorStop(1, '#ffb71800')
    c.fillStyle = light
    c.globalAlpha = b * (0.38 + 0.12 * sin(t * 2))
    for (let i = 0; i < 36; i++) {
      c.rotate(0.16 + r(i) * 0.05)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(h, 0)
      c.lineTo(h, h * r(i) * 0.09)
      c.fill()
    }
    c.restore()
    for (let i = 0; i < 125; i++) {
      let u = (r(i) + t * 0.047) % 1
      c.globalAlpha = sin(u * 3.14)
      c.fillStyle = '#ffe69b'
      c.beginPath()
      c.arc(
        W * r(i + 777) + a * 65 * sin(t + i),
        H * (1 - u),
        0.5 + 3 * u * r(i + 3),
        0,
        7,
      )
      c.fill()
    }
    for (let i = 0; i < 950; i++) {
      let x = W * r(i),
        y = H * (1.03 - 0.09 * r(i + 17)),
        l = h * (0.02 + 0.14 * r(i + 4) ** 3) * 1
      let bend =
        l * (0.32 + a * (0.35 * sin(t * 2 + x * 0.011) + 0.2 * sin(t * 3 + i)))
      c.globalAlpha = 0.68
      c.fillStyle = i % 7 ? '#243512' : '#ffc953'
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
