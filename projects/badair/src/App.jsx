import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const shells = [['Rust', '#b9532a', null], ['Moss', '#5d7a35', [0.42, 0.58, 0.24, 1]], ['Deep water', '#27607c', [0.2, 0.46, 0.64, 1]], ['Warning', '#d8b321', [1.05, 0.82, 0.1, 1]]]
const words = ['Breathable. Ironically.', 'Seams held.', 'Hat stayed on.', 'You are only making it stronger.']

export default function App() {
  const [shell, setShell] = useState(0)
  const [gusts, setGusts] = useState(0)
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'gust') setGusts(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Badair</a>
        <section className="copy arrive">
          <h1><span>Dress</span> <span>for</span> <span>bad</span> <span>air</span></h1>
          <p>Shells, wraps and filters for ash, sleet, sand and that one street where it always smells of soup.</p>
          <button type="button" data-act className="blow" onClick={() => act('gust')}>Make it worse</button>
        </section>
        <section className="rack">
          <fieldset><legend>The Ashfall shell in <b>{shells[shell][0].toLowerCase()}</b></legend>
            {shells.map(([name, color, dye], i) => <label key={name} style={{ '--c': color }}><input type="radio" name="shell" aria-label={name} checked={shell === i} onChange={() => { setShell(i); act('dye', dye) }} /><i /></label>)}
          </fieldset>
          <p aria-live="polite">{words[Math.min(gusts, words.length - 1)]}</p>
        </section>
      </>}
    </Stage>
  )
}
