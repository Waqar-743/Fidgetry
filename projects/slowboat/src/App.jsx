import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const paces = {
  drift: ['Drift', 'Eleven days, or until the tea runs out.'],
  paddle: ['Paddle', 'Six days. You will meet the same heron twice.'],
  hurry: ['Hurry', 'Four days. The boatman will not say it, but he is disappointed.'],
}

export default function App() {
  const [pace, setPace] = useState('drift')
  const [status, setStatus] = useState('Click the water and he will row over.')
  return (
    <Stage config={config} onEvent={name => { if (name === 'called') setStatus('He has seen you. Give him a minute.'); if (name === 'arrived') setStatus('Here he is. Mind the step.') }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Slowboat</a>
        <section className="copy arrive">
          <h1>Nowhere to be by Tuesday</h1>
          <p>Small boats, long rivers, one lantern. We plan the route and then talk you out of rushing it.</p>
        </section>
        <section className="pace solid" aria-label="Choose a pace">
          <div role="group" aria-label="Pace">{Object.entries(paces).map(([key, [name]]) => <button type="button" data-act key={key} aria-pressed={pace === key} onClick={() => { setPace(key); act(key) }}>{name}</button>)}</div>
          <p>{paces[pace][1]}</p>
          <p className="status" aria-live="polite">{status}</p>
        </section>
      </>}
    </Stage>
  )
}
