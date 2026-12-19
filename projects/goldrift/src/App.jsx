import { useEffect, useRef, useState } from 'react'
import scene from './motion'
export default function App() {
  const ref = useRef(),
    controls = useRef()
  const [paused, pause] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [focus, set] = useState(false)
  useEffect(() => {
    const engine = scene(ref.current, controls.current)
    window.__heroScene = engine
    return () => {
      engine.destroy()
      delete window.__heroScene
    }
  }, [])
  return (
    <main
      className={focus ? 'focus' : ''}
      onKeyDown={(e) => {
        if (e.key === 'Escape') set(false)
      }}
    >
      <canvas ref={ref} />
      <header>
        <strong>
          <img src="./favicon.svg" width="36" alt="" />
          Goldrift
        </strong>
        <nav>
          <button
            onClick={() => controls.current.querySelector('input').focus()}
          >
            Atmosphere
          </button>
          <button
            aria-label={paused ? 'Play' : 'Pause'}
            className="round"
            onClick={() => pause(window.__heroScene.toggle())}
          >
            {paused ? '▶' : 'Ⅱ'}
          </button>
        </nav>
      </header>
      <section>
        <small>☼ DAWN / 05:42</small>
        <h1>
          Where the
          <br />
          horizon
          <br />
          <em>catches fire.</em>
        </h1>
        <p>Stand above the clouds as dawn breaks over the ridge.</p>
      </section>
      <button className="cta" onClick={() => set(!focus)}>
        {focus ? 'Back to overview' : 'Take in the view'} {focus ? '×' : '↗'}
      </button>
      <footer ref={controls}>
        <label>
          Wind
          <input type="range" defaultValue="60" />
        </label>
        <label>
          Glow
          <input type="range" defaultValue="55" />
        </label>
      </footer>
    </main>
  )
}
