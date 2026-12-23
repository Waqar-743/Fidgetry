import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

export default function App() {
  const [lit, setLit] = useState(0)
  const [night, setNight] = useState(false)
  const [shots, setShots] = useState(0)
  return (
    <Stage config={config} className={night ? 'night' : ''} onEvent={(name, data) => { if (name === 'lit') setLit(data); if (name === 'night') setNight(data); if (name === 'shot') setShots(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Rampart</a>
        <section className="copy arrive">
          <h1>Money that sleeps well</h1>
          <p>Savings behind two metres of stone, on an island, with a garrison that has had nothing to do since 1484.</p>
        </section>
        <section className="keep">
          <dl><div><dt>Accounts home safe</dt><dd>{lit} of 12</dd></div><div><dt>Ships warned off</dt><dd>{shots}</dd></div></dl>
          <button type="button" data-act onClick={() => act(night ? 'morning' : 'night')}>{night ? 'Wake them up' : 'Lock up for the night'}</button>
        </section>
        <p className="how">Light the windows. Tap the sea to fire.</p>
      </>}
    </Stage>
  )
}
