// The two-car local that crosses the fields every thirty seconds, and the departure board
// beside the call to action. Plugged into the shared hero through config.extend.
import { makeSprite } from '../../../shared/hero-kit/kit.js'

const ART_WIDTH = 1672
const RAIL = 0.6905 // rail head, as a fraction of the painting's height
const TRAIN_LENGTH = 430 // in painting pixels, two cars
const PERIOD = 30 // seconds between departures at normal speed

// Painted once per resize, then moved as a single bitmap.
function paintTrain(scale) {
  const car = 210, height = 64
  const sprite = makeSprite(TRAIN_LENGTH * scale, (height + 10) * scale, c => {
    c.scale(scale, scale)
    for (let index = 0; index < 2; index++) {
      const x = index * (car + 6)
      const front = index === 1
      c.fillStyle = '#5c6470'; c.fillRect(x + 6, 1, car - 12, 5)
      c.fillStyle = '#8b939d'; c.fillRect(x + 40, -1, 34, 4); c.fillRect(x + 130, -1, 34, 4)
      const body = c.createLinearGradient(0, 4, 0, height)
      body.addColorStop(0, '#fff8e8'); body.addColorStop(0.55, '#f1e6cc'); body.addColorStop(0.56, '#c3262a'); body.addColorStop(1, '#8f1c22')
      c.fillStyle = body
      c.beginPath()
      c.moveTo(x, 8); c.lineTo(x + car - (front ? 10 : 0), 8)
      if (front) { c.quadraticCurveTo(x + car, 9, x + car, 22); c.lineTo(x + car, height - 6) } else c.lineTo(x + car, height - 6)
      c.lineTo(x, height - 6); c.closePath(); c.fill()
      c.fillStyle = '#c3262a'; c.fillRect(x, 8, car - (front ? 10 : 0), 4)
      for (let w = 0; w < 9; w++) {
        const wx = x + 12 + w * 20.5
        if (w === 2 || w === 6) {
          c.fillStyle = '#d7ccb2'; c.fillRect(wx - 1, 15, 15, 40)
          c.fillStyle = '#1d2a36'; c.fillRect(wx + 1, 18, 11, 14)
          continue
        }
        const glass = c.createLinearGradient(0, 17, 0, 33)
        glass.addColorStop(0, '#9fd3f1'); glass.addColorStop(0.45, '#2d5674'); glass.addColorStop(1, '#16273a')
        c.fillStyle = '#20303d'; c.fillRect(wx, 16, 15, 18)
        c.fillStyle = glass; c.fillRect(wx + 1, 17, 13, 16)
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(wx + 2, 18, 3, 7)
      }
      if (front) {
        c.fillStyle = '#16273a'; c.fillRect(x + car - 9, 16, 7, 15)
        c.fillStyle = '#fff4b8'; c.fillRect(x + car - 5, 44, 4, 4)
        c.fillStyle = 'rgba(255,244,184,.35)'; c.beginPath(); c.arc(x + car - 2, 46, 7, 0, Math.PI * 2); c.fill()
      }
      c.strokeStyle = 'rgba(60,20,20,.55)'; c.lineWidth = 1; c.strokeRect(x + 0.5, 8.5, car - 1, height - 15)
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 2, 9, car - 14, 1)
      c.fillStyle = '#1c2026'; c.fillRect(x + 4, height - 6, car - 8, 5)
      for (const b of [26, car - 52]) {
        c.fillStyle = '#121519'; c.fillRect(x + b, height - 3, 30, 6)
        c.fillStyle = '#2d333b'; c.beginPath(); c.arc(x + b + 7, height + 3, 4, 0, 7); c.arc(x + b + 23, height + 3, 4, 0, 7); c.fill()
      }
    }
    c.fillStyle = '#2a2f36'; c.fillRect(car - 1, 20, 8, 30)
  })
  return sprite
}

export default function extend({ root, flags }) {
  const status = root.querySelector('[data-status]')
  let train = null, scale = 1, clock = PERIOD - 5, last = ''
  const speed = () => (flags.express ? 2.4 : 1)
  const position = () => -0.32 + ((clock % PERIOD) / PERIOD) * 1.7
  return {
    layout(box, view) { scale = (box.w * view.ratio) / ART_WIDTH; train = paintTrain(scale) },
    update(dt) {
      clock += dt * speed()
      const x = position(), passing = x > -0.27 && x < 1.02
      const seconds = Math.ceil(((PERIOD - clock % PERIOD) % PERIOD) / speed())
      const text = passing ? 'Now passing' : `Next local in 0:${String(seconds % 60).padStart(2, '0')}`
      if (text !== last && status) { status.textContent = text; last = text }
    },
    // Drawn under the drifting seeds so they pass in front of the carriages.
    renderBelow(c, time, box) {
      if (!train) return
      const tx = box.x + position() * box.w, ty = box.y + RAIL * box.h - 70 * scale
      if (tx > c.canvas.width || tx + TRAIN_LENGTH * scale < 0) return
      c.fillStyle = 'rgba(20,24,18,.28)'
      c.fillRect(tx + 4 * scale, ty + 66 * scale, TRAIN_LENGTH * scale, 5 * scale)
      c.drawImage(train.canvas, tx, ty + Math.sin(time * 9) * 0.25 * scale, train.width, train.height)
    },
  }
}
