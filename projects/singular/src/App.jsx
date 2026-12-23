import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import { createBlackHole } from './blackhole.js'

const config = {
  base: import.meta.env.BASE_URL,
  rows: ['orders.csv', '4,102 clicks', 'final_v7.xlsx', 'sensor 12', 'refunds', 'the other CRM', 'march.json', 'support tickets', 'a fax', 'signups', 'Dana’s spreadsheet', 'returns', 'logs, all of them'],
}

export default function App() {
  const [eaten, setEaten] = useState(0)
  const [hot, setHot] = useState(false)
  return (
    <Stage config={config} create={createBlackHole} onEvent={(name, data) => { if (name === 'eaten') setEaten(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Singular</a>
        <section className="copy arrive">
          <h1>All of it, in one place</h1>
          <p>Every table, export and forgotten spreadsheet your company owns, pulled into a single store you can question in plain words. Nothing escapes. That is the feature.</p>
          <div className="row"><button type="button" data-act className="feed" onClick={() => act()}>Throw some data in</button>
            <button type="button" className="mode" aria-pressed={hot} onClick={() => { setHot(!hot); act('heat') }}>{hot ? 'Cool it down' : 'Heat it up'}</button></div>
        </section>
        <p className="meter" aria-live="off"><b>{eaten}</b> files swallowed</p>
        <p className="how">Drag to orbit. Scroll to go closer. Click to drop a file.</p>
      </>}
    </Stage>
  )
}
