import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { prefersReducedMotion } from './kit.js'
import Icon from '../hero-kit/icons.jsx'
import { createStage } from './stage.js'

// The frame every layered hero shares: the painted scene, a pause button and loading states.
// Copy, layout and product UI belong to the project and arrive as children(act).
// Scenes filmed twice carry a `tall` version (own picture, clip and rig) for upright screens.
export default function Stage({ config, ...rest }) {
  const [tall, setTall] = useState(() => matchMedia('(max-aspect-ratio: 1/1)').matches)
  useEffect(() => {
    const media = matchMedia('(max-aspect-ratio: 1/1)'), change = () => setTall(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  const upright = Boolean(config.tall) && tall
  const shown = useMemo(() => (upright ? { ...config, ...config.tall } : config), [config, upright])
  return <Scene {...rest} config={shown} />
}

function Scene({ config, onEvent, children, className = '', create = createStage }) {
  const root = useRef(null), stage = useRef(null), artbox = useRef(null), paint = useRef(null), fx = useRef(null), controller = useRef(null)
  const listener = useRef(onEvent)
  const [paused, setPaused] = useState(prefersReducedMotion)
  useEffect(() => { listener.current = onEvent })
  useEffect(() => {
    const scene = create(root.current, { stage: stage.current, artbox: artbox.current, paint: paint.current, fx: fx.current }, config, (name, data) => listener.current?.(name, data))
    controller.current = window.__heroScene = scene
    return () => { scene.destroy(); delete window.__heroScene }
  }, [config, create])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => { if (media.matches) { setPaused(true); controller.current?.setPaused(true) } }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  const act = useCallback((...args) => controller.current?.act(...args), [])
  const toggle = () => { controller.current.setPaused(!paused); setPaused(!paused) }
  return (
    <main ref={root} className={`hero ${className}`} data-layout="stage">
      <div className="stage" ref={stage} aria-hidden="true">
        <div className="artbox" ref={artbox}><canvas className="paint" ref={paint} />{config.rig && <img className="flat" src={`${config.base}art/${config.still ?? 'plate.webp'}`} alt="" />}</div>
        <canvas className="fx" ref={fx} />
      </div>
      <div className="scene-error" role="alert">The scene could not load. <button type="button" onClick={() => window.location.reload()}>Try again</button></div>
      {children(act)}
      <button type="button" className="pause" aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={toggle}><Icon name={paused ? 'play' : 'pause'} size={18} /></button>
    </main>
  )
}
