import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const steeps = [['A minute', [0.12, 0], 'Tastes like rain. You will want another.'], ['Ten minutes', [0.55, 0.25], 'Now it has something to say.'], ['An hour', [1, 1], 'Your phone has given up on you. Good.']]

export default function App() {
  const [steep, setSteep] = useState(1)
  return (
    <Stage config={config} className={'steep-' + steep}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Jadewater</a>
        <section className="copy arrive">
          <h1>Steep for an hour</h1>
          <p>A tea house past the second waterfall. There is one boat, it leaves when the pot is empty, and nobody has ever been in a rush to finish.</p>
        </section>
        <section className="pot">
          <fieldset><legend>How long have you got?</legend>
            {steeps.map(([name, look], i) => <label key={name}><input type="radio" name="steep" data-act={i === 2 || undefined} checked={steep === i} onChange={() => setSteep(i)} onClick={() => act('steep', look)} /><i aria-hidden="true" /><span>{name}</span></label>)}
          </fieldset>
          <p aria-live="polite">{steeps[steep][2]}</p>
        </section>
      </>}
    </Stage>
  )
}
