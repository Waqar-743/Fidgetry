import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

export default function App() {
  const [pulled, setPulled] = useState(0)
  const [open, setOpen] = useState(false)
  const [says, setSays] = useState('Go on. Pull it out.')
  const heard = (name, data) => {
    if (name === 'pulled') { setPulled(data); setSays(['Better.', 'Thank you. Again.', 'You are good at this.', 'I should move house.'][Math.min(data - 1, 3)]) }
    if (name === 'hit') setSays('Every time.')
    if (name === 'visor') { setOpen(data); setSays(data ? 'Oh. It is a nice evening.' : 'Right. Back to it.') }
  }
  return (
    <Stage config={config} onEvent={heard}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Stillstanding</a>
        <section className="copy arrive">
          <h1>It has been one of those days</h1>
          <p>Home, health and income cover for people who get back up. Tell us what happened once. We sort it while you sit in a field.</p>
        </section>
        <section className="claim solid" aria-label="Claims so far">
          <p className="says" aria-live="polite">&ldquo;{says}&rdquo;</p>
          <dl><div><dt>Arrows removed</dt><dd>{pulled}</dd></div><div><dt>Paid out</dt><dd>${(pulled * 1250).toLocaleString('en-US')}</dd></div></dl>
          <button type="button" data-act onClick={() => act()}>{open ? 'Close the visor' : 'Help him out'}</button>
        </section>
      </>}
    </Stage>
  )
}
