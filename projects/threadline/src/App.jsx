import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

const apps = ['Payments', 'Email', 'Search', 'Sign-in', 'Storage', 'Logs']

export default function App() {
  const [tied, setTied] = useState([])
  const [note, setNote] = useState('Pick an app and the courier ties it on.')
  const heard = name => {
    if (name === 'cleared') setTied([])
    if (name === 'miss') setNote('That was a wall. Aim for an app.')
  }
  return (
    <Stage config={config} onEvent={heard}>
      {act => {
        const tie = (event, app) => {
          const tile = event.currentTarget.getBoundingClientRect(), root = event.currentTarget.closest('.hero').getBoundingClientRect()
          act(app, tile.right - root.left - 6, tile.top - root.top + tile.height / 2)
          const next = tied.includes(app) ? tied.filter(item => item !== app) : [...tied, app]
          setTied(next)
          setNote(next.length === apps.length ? 'Everything talks to everything. Go home early.' : next.length ? `${next.length} tied together. No glue code.` : 'Cut loose. Nothing was harmed.')
        }
        return <>
          <a className="brand" href="./"><i aria-hidden="true" />Threadline</a>
          <section className="copy arrive">
            <h1>One thread through everything</h1>
            <p>Threadline connects the services you already pay for. You write one call. The courier does the climbing.</p>
          </section>
          <div className="board solid">
            <ul aria-label="Apps to connect">{apps.map(app => <li key={app}><button type="button" data-act aria-pressed={tied.includes(app)} onClick={event => tie(event, app)}><b aria-hidden="true" />{app}</button></li>)}</ul>
            <p aria-live="polite">{note}</p>
          </div>
        </>
      }}
    </Stage>
  )
}
