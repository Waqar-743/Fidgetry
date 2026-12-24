import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const moods = [['watch', 'Watching'], ['hunt', 'Hunting'], ['play', 'Playing']]
const reports = ['Nobody yet. The cat is patient.', 'That was you. It knew before you did.', 'Still you.', 'It has started to enjoy this.', 'Please stop tapping the cat.']

export default function App() {
  const [caught, setCaught] = useState(0)
  const [mood, setMood] = useState('watch')
  return (
    <Stage config={config} className={'mood-' + mood} onEvent={(name, data) => { if (name === 'caught') setCaught(data.count) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Voltcat</a>
        <section className="copy arrive">
          <h1>It saw you first</h1>
          <p>Voltcat walks your network all night. It learns what normal looks like, then waits very quietly for anything that isn&rsquo;t.</p>
          <button type="button" data-act className="go" onClick={() => act()}>Try to sneak in</button>
        </section>
        <p className="report" aria-live="polite"><b>{caught} caught</b>{reports[Math.min(caught, reports.length - 1)]}</p>
        <fieldset className="moods"><legend className="sr">Mood</legend>
          {moods.map(([id, label]) => <label key={id} className={id}><input type="radio" name="mood" checked={mood === id} onChange={() => setMood(id)} /><span>{label}</span></label>)}
        </fieldset>
      </>}
    </Stage>
  )
}
