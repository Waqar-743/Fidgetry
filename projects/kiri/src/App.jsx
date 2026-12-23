import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const flavours = [
  { name: 'Yuzu', note: 'Sharp, sunny, gone in four sips.', hue: 0 },
  { name: 'Plum', note: 'Sour first. Then it apologises.', hue: 285 },
  { name: 'Mint', note: 'Like opening a window.', hue: 95 },
]

export default function App() {
  const [pick, setPick] = useState(0)
  const [bag, setBag] = useState(0)
  const [cuts, setCuts] = useState(0)
  const flavour = flavours[pick]
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'cut') setCuts(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Kiri</a>
        <h1 className="arrive"><span>Cut the</span> <span>thirst</span></h1>
        <p className="score" aria-live="polite">{cuts ? <><b>{cuts}</b> yuzu halved</> : 'Drag across the fruit. You have a sword.'}</p>
        <section className="product solid" aria-label="Choose a flavour">
          <img key={pick} src={`${import.meta.env.BASE_URL}art/can.webp`} alt={`A can of Kiri ${flavour.name}`} style={{ filter: `hue-rotate(${flavour.hue}deg)` }} />
          <div>
            <div className="flavours" role="group" aria-label="Flavour">{flavours.map((item, i) => <button type="button" key={item.name} aria-pressed={pick === i} onClick={() => setPick(i)}>{item.name}</button>)}</div>
            <p>Sparkling water, real fruit, nothing else in the can. {flavour.note}</p>
            <div className="buy"><button type="button" className="add" onClick={() => { setBag(bag + 1); act() }} data-act>Add 12 cans, $24</button><span aria-live="polite">{bag > 0 && `${bag * 12} in your bag`}</span></div>
          </div>
        </section>
      </>}
    </Stage>
  )
}
