import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const forces = [
  [1, 'Drizzle', 'Honestly, overdressed. But you look good.'],
  [2, 'Downpour', 'Dry shoulders, dry phone, smug face.'],
  [4, 'Biblical', 'Tested on a hill, by someone who lost a bet.'],
]

export default function App() {
  const [force, setForce] = useState(1)
  const [size, setSize] = useState('M')
  const [bag, setBag] = useState([])
  const [strikes, setStrikes] = useState(0)
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'strike') setStrikes(data) }}>
      {act => <>
        <header><a className="brand" href="./"><i aria-hidden="true" />Stormcoat</a><p className="bag" aria-live="polite">{bag.length ? `Bag: ${bag.length} coat${bag.length > 1 ? 's' : ''}, size ${bag.at(-1)}` : 'Bag is empty and so is the moor'}</p></header>
        <section className="copy arrive">
          <h1>Please let it rain</h1>
          <p>The Wanderer is eleven overlapping layers and one very large hood. We photograph it in bad weather because that is the point of it.</p>
        </section>
        <section className="shop solid" aria-label="The Wanderer coat">
          <div className="weather" role="group" aria-label="Weather">{forces.map(([value, name], i) => <button type="button" data-act key={name} aria-pressed={force === i} onClick={() => { setForce(i); act('force', value) }}>{name}</button>)}</div>
          <p className="verdict">{forces[force][2]}</p>
          <div className="buy">
            <div role="group" aria-label="Size">{['S', 'M', 'L', 'XL'].map(item => <button type="button" key={item} aria-pressed={size === item} onClick={() => setSize(item)}>{item}</button>)}</div>
            <button type="button" className="add" onClick={() => { setBag([...bag, size]); act() }}>Add to bag, $340</button>
          </div>
        </section>
        <p className="strikes">{strikes ? `${strikes} lightning ${strikes === 1 ? 'strike' : 'strikes'}. That was you.` : 'Click the sky.'}</p>
      </>}
    </Stage>
  )
}
