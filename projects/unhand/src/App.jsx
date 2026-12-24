import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const lines = ['Go on, then. Try to take the sword.', 'No.', 'Also no.', 'He saw that coming.', 'Your colleagues tried this too.', 'Still his.', 'He could do this all night. He does.']
const secrets = [['Payroll login', 'R4ven-quiet-hinge'], ['Server root', 'fold.the.tide.9'], ['The office wifi', 'definitelynotwifi']]
const noise = '#%&*+=?/<>{}'

function Secret({ name, value }) {
  const [text, setText] = useState('•'.repeat(value.length))
  // Reaching for a password only stirs it. It is never shown.
  const stir = () => {
    let left = 9
    const shuffle = () => {
      setText(left-- > 0 ? [...value].map(() => noise[Math.floor(Math.random() * noise.length)]).join('') : '•'.repeat(value.length))
      if (left > -2) setTimeout(shuffle, 45)
    }
    shuffle()
  }
  return <li><button type="button" onClick={stir} onPointerEnter={stir} aria-label={`${name}, hidden`}><span>{name}</span><code aria-hidden="true">{text}</code></button></li>
}

export default function App() {
  const [tries, setTries] = useState(0)
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'try') setTries(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Unhand</a>
        <section className="copy arrive">
          <h1>You can look.</h1>
          <p>Unhand keeps your team&rsquo;s passwords, keys and tokens behind one guard who does not blink, does not chat and does not hand things over.</p>
          <div className="row"><button type="button" data-act className="blade" onClick={act}>Try to take it</button>
            <p className="tally" aria-live="polite"><b>{tries}</b>{lines[Math.min(tries, lines.length - 1)]}</p></div>
        </section>
        <ul className="vault solid" aria-label="Example vault">{secrets.map(([name, value]) => <Secret key={name} name={name} value={value} />)}</ul>
      </>}
    </Stage>
  )
}
