import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const pace = value => (value < 20 ? 'Letting the horses pass' : value < 45 ? 'Dawdling' : value < 75 ? 'Late, but not worried' : 'The driver has a date')

export default function App() {
  const [speed, setSpeed] = useState(50)
  const [wishes, setWishes] = useState(0)
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'wish') setWishes(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Windowseat</a>
        <section className="copy arrive">
          <h1>Leave the window open</h1>
          <p>Night trains with real windows, a small lamp and nobody asking about your day. Fall asleep in one country, wake up in the next.</p>
          <button type="button" data-act className="toot" onClick={() => act('whistle')}>Pull the whistle</button>
        </section>
        <div className="throttle">
          <label htmlFor="speed">{pace(speed)}</label>
          <input id="speed" type="range" min="0" max="100" value={speed} style={{ '--at': speed + '%' }} onChange={event => { const next = Number(event.target.value); setSpeed(next); act('speed', next / 100) }} />
          <p aria-live="polite">{wishes ? `${wishes} ${wishes === 1 ? 'wish' : 'wishes'} made` : 'Tap the sky to make a wish'}</p>
        </div>
      </>}
    </Stage>
  )
}
