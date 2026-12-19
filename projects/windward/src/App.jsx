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
          Windward Hill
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
        <small>— THE SUMMER COAST</small>
        <h1>
          Wide air,
          <br />
          <em>salt light.</em>
        </h1>
        <p>A hill above the sea and nothing else on the schedule.</p>
      </section>
      <button className="cta" onClick={() => set(!focus)}>
        {focus ? 'Back to overview' : 'Watch the breeze'} {focus ? '×' : '↗'}
      </button>
      <footer ref={controls}>
        <label>
          Wind
          <input type="range" defaultValue="60" />
        </label>
        <label>
          Sunset
          <input type="range" defaultValue="0" />
        </label>
      </footer>
    </main>
  )
}
