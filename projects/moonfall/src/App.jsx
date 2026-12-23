import { useState } from 'react'
import Stage from '../../../shared/stage-kit/Stage.jsx'
import config from './scene.js'

export default function App() {
  const [dark, setDark] = useState(false)
  const [wanted, setWanted] = useState(false)
  return (
    <Stage config={config} onEvent={(name, data) => { if (name === 'dark') setDark(data) }}>
      {act => <>
        <a className="brand" href="./"><i aria-hidden="true" />Moonfall</a>
        <p className="date">Out in October, after dark</p>
        <section className="copy arrive">
          <h1>Put the moon down</h1>
          <p>A stealth game with one lamp in it. Drag the moon behind the mountains and the guards go blind. So do you.</p>
          <div className="row">
            <button type="button" className="want" aria-pressed={wanted} onClick={() => setWanted(!wanted)}>{wanted ? 'It is on your list' : 'Wishlist the game'}</button>
            <button type="button" data-act className="drop" onClick={() => act()}>{dark ? 'Bring it back' : 'Drop the moon'}</button>
          </div>
        </section>
        <p className="line" aria-live="polite">{dark ? 'Good. Now walk quietly.' : 'They can see you.'}</p>
      </>}
    </Stage>
  )
}
