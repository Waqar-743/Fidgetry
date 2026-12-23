import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const services = [['Checkout', 'Down 4 min'], ['Search', 'Slow, 2.1 s'], ['Sign-in', 'Down 40 s']]

export default function App() {
  const [found, setFound] = useState([])
  const [time, setTime] = useState(null)
  const heard = (name, data) => {
    if (name === 'found') setFound(list => [...list, data])
    if (name === 'done') setTime(data)
  }
  return (
    <Stage config={config} onEvent={heard}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Keeplight</a>
        <section className="copy arrive">
          <h1>Something out there is down</h1>
          <p>Keeplight sweeps every service you run, all night, and wakes you before your customers do. Point the beam. There are three.</p>
        </section>
        <section className="log solid" aria-label="Services">
          <ul>{services.map(([name, fault], i) => {
            const seen = found.includes(i)
            return <li key={name} data-seen={seen}><span>{seen ? name : 'Unknown'}</span><b>{seen ? fault : 'In the dark'}</b></li>
          })}</ul>
          {time === null
            ? <button type="button" data-act onClick={() => act()}>Sweep it for me</button>
            : <button type="button" data-act onClick={() => { act('reset'); setFound([]); setTime(null) }}>Found in {time.toFixed(1)} s. Go dark again</button>}
          <p className="sr" aria-live="polite">{found.length} of 3 found</p>
        </section>
      </>}
    </Stage>
  )
}
