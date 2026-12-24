// A short looping clip that stands in for the still plate. The still is drawn first and stays
// whenever the clip cannot play, so a scene never waits for its film.

import { isPreview, prefersReducedMotion } from './kit.js'

export function createFilm(src, { rate = 1, onReady } = {}) {
  const video = document.createElement('video')
  Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'auto', disableRemotePlayback: true })
  video.setAttribute('muted', ''); video.setAttribute('playsinline', '')
  let wanted = false, live = false, shown = -1, gone = false
  const start = () => { if (wanted && !gone && video.paused) video.play().catch(() => {}) }
  video.addEventListener('playing', () => { if (!live) { live = true; onReady?.() } })
  // Gallery cards and visitors who save data keep the still picture.
  const skip = isPreview || navigator.connection?.saveData
  const load = () => { if (!skip && !video.src) { video.src = src; video.playbackRate = video.defaultPlaybackRate = rate } }
  if (!prefersReducedMotion()) load()
  return {
    video,
    get live() { return live },
    // True once per new picture, so the texture is only uploaded when there is something new.
    fresh() {
      if (!live || video.readyState < 2 || video.currentTime === shown) return false
      shown = video.currentTime
      return true
    },
    setRate(value) { const next = Math.min(4, Math.max(0.1, value)); if (Math.abs(video.playbackRate - next) > 0.02) video.playbackRate = next },
    play() { wanted = true; load(); start() },
    pause() { wanted = false; video.pause() },
    destroy() { gone = true; video.pause(); video.removeAttribute('src'); video.load() },
  }
}
