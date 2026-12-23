import { useRef, useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const paints = [['Marmalade', '#ff6a1f', null], ['Poison', '#a9e021', [0.5, 0.95, 0.1, 1]], ['Bruise', '#8a56ff', [0.52, 0.28, 1.15, 1]], ['Bone', '#efe6d6', [0.95, 0.9, 0.84, 1]]]

function Dial() {
  const ticks = Array.from({ length: 10 }, (_, i) => i)
  const spot = (i, r) => { const a = (-210 + i * (240 / 9)) * Math.PI / 180; return [60 + Math.cos(a) * r, 60 + Math.sin(a) * r] }
  return (
    <svg className="dial" viewBox="0 0 120 104" aria-hidden="true">
      {ticks.map(i => { const [a, b] = spot(i, 54), [c, d] = spot(i, 46), [x, y] = spot(i, 36); return <g key={i} className={i > 7 ? 'hot' : ''}><line x1={a} y1={b} x2={c} y2={d} /><text x={x} y={y + 4}>{i}</text></g> })}
      <path className="needle" d="M58.6 66 L60 12 L61.4 66 Z" /><circle cx="60" cy="60" r="5" />
    </svg>
  )
}

export default function App() {
  const [paint, setPaint] = useState(0)
  const [bangs, setBangs] = useState(0)
  const holding = useRef(false), since = useRef(0)
  return (
    <Stage config={config} className={'paint-' + paint} onEvent={(name, data) => { if (name === 'bang') setBangs(data); if (name === 'ready') setPaint(0) }}>
      {act => {
        const press = () => { holding.current = true; since.current = performance.now(); act('hold') }, lift = () => { if (holding.current) { holding.current = false; act('let-go') } }
        return <>
          <a className="brand" href="./"><i aria-hidden="true" />Redline</a>
          <section className="copy arrive">
            <h1>Built angry</h1>
            <p>Forty cars a year, each made by six people who could not agree on anything except more noise.</p>
          </section>
          <div className="pedal">
            <Dial />
            <div>
              <button type="button" data-act className="rev" onPointerDown={press} onPointerUp={lift} onPointerLeave={lift} onPointerCancel={lift} onClick={event => { if (!event.detail || performance.now() - since.current < 300) act('blip') }}>Hold to rev</button>
              <p aria-live="polite">{bangs ? `${bangs} ${bangs === 1 ? 'neighbour' : 'neighbours'} woken` : 'Sound on. Sorry in advance.'}</p>
            </div>
          </div>
          <fieldset className="paints"><legend>{paints[paint][0]}</legend>
            {paints.map(([name, color, dye], i) => <label key={name} style={{ '--c': color }}><input type="radio" name="paint" aria-label={name} checked={paint === i} onChange={() => { setPaint(i); act('paint', dye) }} /><i /></label>)}
          </fieldset>
        </>
      }}
    </Stage>
  )
}
