import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import { createWall } from './wall.js'

const config = { base: import.meta.env.BASE_URL, start: 2 }
const remarks = ['Tap a letter. She will go for it.', 'Nice. Shake it out.', 'Now do it with less face.', 'You make this look like her problem.', 'Forearms: gone. Smile: suspicious.']

export default function App() {
  const [moves, setMoves] = useState(0)
  const [falls, setFalls] = useState(0)
  const [slipped, setSlipped] = useState(false)
  const line = text => <span className="line" aria-hidden="true">{[text.slice(0, 2), text.slice(2)].map((pair, n) => <span className="pair" key={n}>{[...pair].map((letter, i) => <span className="letter" key={i}>{letter}</span>)}</span>)}</span>
  return (
    <Stage config={config} create={createWall} onEvent={(name, data) => {
      if (name === 'move') { setMoves(data.moves); setSlipped(false) }
      if (name === 'fall') { setFalls(data); setSlipped(true) }
    }}>
      {act => <>
        <h1 aria-label="Hold fast">{line('HOLD')}{line('FAST')}</h1>
        <img className="shade" src={config.base + 'art/climber.webp'} alt="" /><img className="climber" src={config.base + 'art/climber.webp'} alt="" />
        <a className="brand" href="./"><i aria-hidden="true" />Holdfast</a>
        <section className="foot">
          <p>Forty routes, two saunas and a mat that has caught better people than you. First climb is free.</p>
          <button type="button" data-act className="go" onClick={() => act()}>Send her</button>
          <p className="tally" aria-live="polite"><b>{moves} up, {falls} down</b>{slipped ? 'That was wall. Holds are blue.' : remarks[Math.min(moves > 1 ? moves - 1 : 0, remarks.length - 1)]}</p>
        </section>
      </>}
    </Stage>
  )
}
