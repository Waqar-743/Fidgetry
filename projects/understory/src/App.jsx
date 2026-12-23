import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const loads = ['the deadline', 'that phone call', 'sleeping badly', 'being fine', 'all of it']

export default function App() {
  const [leaves, setLeaves] = useState(0)
  const [gone, setGone] = useState([])
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'leaves') setLeaves(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Understory</a>
        <section className="copy arrive">
          <h1>Shake something loose</h1>
          <p>Talk to a therapist from wherever you already are. Trees drop what they cannot carry through winter. You are allowed to do that too.</p>
          <fieldset className="loads">
            <legend>What are you carrying today?</legend>
            {loads.map(load => <button type="button" data-act key={load} disabled={gone.includes(load)} onClick={() => { act(load); setGone([...gone, load]) }}>{load}</button>)}
          </fieldset>
          <p className="count" aria-live="polite">{gone.length === loads.length
            ? <button type="button" onClick={() => setGone([])}>That was all of it. Pick them up again?</button>
            : leaves ? `${leaves} leaves let go. The tree is fine.` : 'Or just click the tree.'}</p>
        </section>
      </>}
    </Stage>
  )
}
