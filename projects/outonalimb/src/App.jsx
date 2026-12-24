import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const records = [
  ['Mild Peril', 'Nobody told the bassist it was a take.'],
  ['Good Enough for Tuesday', 'Four people, one microphone, no plan.'],
  ['The Wrong Shoes', 'Recorded outdoors. Regretted indoors.'],
]

export default function App() {
  const [playing, setPlaying] = useState(null)
  const [quiet, setQuiet] = useState(false)
  return (
    <Stage config={config} className={playing === null ? '' : 'playing'} onEvent={name => { if (name === 'stop') setPlaying(null) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Out on a Limb</a>
        <button type="button" className="quiet" aria-pressed={quiet} onClick={() => { setQuiet(!quiet); act('quiet', !quiet) }}>{quiet ? 'Sound is off' : 'Sound is on'}</button>
        <section className="copy arrive">
          <h1>Records that might not work</h1>
          <p>A small label for first takes and bad ideas that turned out fine. Hit the branch, it is in tune.</p>
        </section>
        <ul className="records solid" aria-label="Records">
          {records.map(([name, note], i) => <li key={name}><button type="button" data-act aria-pressed={playing === i} onClick={() => { if (playing === i) { setPlaying(null); act('stop') } else { setPlaying(i); act('song', i) } }}>
            <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" /><circle cx="20" cy="20" r="7" /><path d="M20 4a16 16 0 0 1 14 8M6 28a16 16 0 0 0 14 8" /></svg>
            <span><b>{name}</b>{note}</span></button></li>)}
        </ul>
      </>}
    </Stage>
  )
}
