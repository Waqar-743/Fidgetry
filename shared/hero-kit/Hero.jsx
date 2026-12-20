import { Fragment, useEffect, useRef, useState } from 'react'
import { createScene } from './scene.js'
import { prefersReducedMotion } from './kit.js'
import Icon from './icons.jsx'

// "Where the sea|*keeps time.*" → two lines; the starred words are set in the accent style.
// Every word is its own span so the title can rise into place word by word.
function Title({ text }) {
  let index = 0
  return text.split('|').map((line, lineIndex, lines) => (
    <Fragment key={lineIndex}>
      <span className="line">
        {line.split(/(\*[^*]+\*)/).filter(Boolean).map((part, partIndex) => {
          const em = part.startsWith('*')
          const words = (em ? part.slice(1, -1) : part).split(/(\s+)/)
          const spans = words.map((word, wordIndex) => (/^\s+$/.test(word) || !word ? word : (
            <span className="word" key={wordIndex}><span style={{ '--i': index++ }}>{word}</span></span>
          )))
          return em ? <em key={partIndex}>{spans}</em> : <Fragment key={partIndex}>{spans}</Fragment>
        })}
      </span>
      {lineIndex < lines.length - 1 && ' '}
    </Fragment>
  ))
}

export default function Hero({ config }) {
  const root = useRef(null), stage = useRef(null), artbox = useRef(null), painting = useRef(null), image = useRef(null)
  const canvas = useRef(null), copy = useRef(null), scene = useRef(null)
  const panel = useRef(null)
  const [topic, setTopic] = useState(0)
  const showTopic = index => {
    setTopic(index)
    panel.current.showModal()
  }
  const [paused, setPaused] = useState(prefersReducedMotion)
  const [wind, setWind] = useState(Math.round((config.wind ?? 0.5) * 100))
  const [flags, setFlags] = useState(() => Object.fromEntries((config.toggles ?? []).map(t => [t.key, Boolean(t.on)])))

  useEffect(() => {
    const controller = createScene(root.current, {
      stage: stage.current, artbox: artbox.current, painting: painting.current, image: image.current, canvas: canvas.current, copy: copy.current,
    }, config)
    scene.current = window.__heroScene = controller
    return () => { controller.destroy(); delete window.__heroScene }
  }, [config])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => { if (media.matches) { setPaused(true); scene.current?.setPaused(true) } }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  const togglePause = () => { scene.current.setPaused(!paused); setPaused(!paused) }
  const setFlag = key => { const value = !flags[key]; scene.current.setFlag(key, value); setFlags({ ...flags, [key]: value }) }
  const { brand, nav = [], eyebrow, title, lede, cta, secondary, meta, slider = { label: 'Wind', icon: 'wind' } } = config

  return (
    <main ref={root} className="hero" data-layout={config.layout ?? 'left'}>
      <div className="stage" ref={stage} aria-hidden="true">
        <div className="artbox" ref={artbox}>
          <img className="art" ref={image} src={`${import.meta.env.BASE_URL}${config.art.src ?? 'art/view.webp'}`} alt="" decoding="async" fetchPriority="high" />
          <canvas className="painting" ref={painting} />
        </div>
        <canvas className="fx" ref={canvas} />
      </div>
      <div className="scene-error" role="alert">
        The scene could not load. <button type="button" onClick={() => window.location.reload()}>Try again</button>
      </div>
      <div className="halo" aria-hidden="true" />

      <header className="bar">
        <a className="brand" href="./" aria-label={`${brand.name} home`}>
          {brand.icon && <Icon name={brand.icon} size={24} />}<span>{brand.name}</span>
        </a>
        {nav.length > 0 && (
          <nav aria-label="Main">{nav.map((item, index) => (
            <button type="button" key={item} aria-haspopup="dialog" onClick={() => showTopic(index)}>{item}</button>
          ))}</nav>
        )}
      </header>

      <section className="copy" ref={copy} aria-labelledby="title">
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="title"><Title text={title} /></h1>
        <p className="lede">{lede}</p>
        <div className="actions">
          <button type="button" className="cta" aria-haspopup="dialog" onClick={() => showTopic(cta.topic)}>{cta.label}<Icon name="arrow" size={18} /></button>
          {secondary && <button type="button" className="secondary" aria-haspopup="dialog" onClick={() => showTopic(secondary.topic)}>{secondary.label}</button>}
          {config.status && (
            <p className="status" aria-live="off"><span className="dot" aria-hidden="true" /><span data-status>{config.status}</span></p>
          )}
        </div>
        {meta && (
          <dl className="meta">{meta.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        )}
      </section>

      <aside className="controls" aria-label="Scene controls">
        <button type="button" className="icon-button" aria-label={paused ? 'Play motion' : 'Pause motion'} aria-pressed={!paused} onClick={togglePause}>
          <Icon name={paused ? 'play' : 'pause'} size={18} />
        </button>
        <label className="slider"><Icon name={slider.icon} size={18} /><span>{slider.label}</span>
          <input type="range" min="0" max="100" value={wind} aria-label={`${slider.label} strength`}
            onChange={event => { setWind(event.target.value); scene.current.setWind(event.target.value / 100) }} />
        </label>
        {(config.toggles ?? []).map(toggle => (
          <button key={toggle.key} type="button" className="toggle" aria-pressed={flags[toggle.key]} onClick={() => setFlag(toggle.key)}>
            {toggle.icon && <Icon name={toggle.icon} size={16} />}{toggle.label}
          </button>
        ))}
      </aside>
      <dialog className="scene-notes" ref={panel} aria-labelledby="topic-heading">
        <small>{brand.name} &middot; Interactive demo</small>
        <h2 id="topic-heading">{nav[topic]}</h2>
        <p aria-live="polite">{config.notes[topic]}</p>
        <div className="topics">{nav.map((item, index) => (
          <button type="button" key={item} aria-pressed={topic === index} onClick={() => setTopic(index)}>{item}</button>
        ))}</div>
        <button className="cta" type="button" onClick={() => panel.current.close()}>Back to scene</button>
      </dialog>
    </main>
  )
}
