import {useEffect,useRef,useState} from 'react'
import {createScene} from './motion'

const stops=[["Valley floor","Start beside the glacial river and follow the gravel road through the pines."],["Ridge camp","At the last bend, leave the truck and walk out to the sunset overlook."]]
export default function App(){
 const canvas=useRef(null), scene=useRef(null), dialog=useRef(null)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [active,setActive]=useState(false)
 const [stop,select]=useState(0)
 useEffect(()=>{
   const controller=createScene(canvas.current)
   scene.current=window.__heroScene=controller
   return ()=>{controller.destroy();delete window.__heroScene}
 },[])
 function open(index){select(index);dialog.current.showModal()}
 return <main className={active?'active':''}>
 <canvas ref={canvas} aria-hidden="true"/>
 <header><strong><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3"><path d="M2 32L17 6L25 20L29 13L39 32H2ZM16 32L25 20"/></svg>Driftpass</strong>
 <nav>{stops.map(([name],j)=><button key={name} onClick={()=>open(j)}>{name}</button>)}</nav></header>
 <article><small>Route 07   /   Alpine circuit</small><h1>OFF THE<br/>MAP.</h1><p>A field guide to high passes, quiet ridges and the roads that end above the clouds.</p><button className="cta" onClick={()=>open(0)}>Explore route <span>↗</span></button></article>
 <footer><button aria-label={paused?'Play':'Pause'} onClick={()=>{scene.current.pause(!paused);pause(!paused)}}>{paused?'▶':'Ⅱ'}</button>
 <label>Wind<input type="range" defaultValue="55" aria-label="Wind" onChange={e=>scene.current.adjust(e.target.value/100)}/></label>
 <button aria-pressed={active} onClick={()=>{scene.current.toggle(!active);setActive(!active)}}>Golden hour</button></footer>
 <dialog ref={dialog}><button className="close" aria-label="Close" onClick={()=>dialog.current.close()}>×</button><small>Driftpass / 0{stop+1}</small><h2>{stops[stop][0]}</h2><p>{stops[stop][1]}</p><button onClick={()=>select(1-stop)}>{stops[1-stop][0]} →</button></dialog>
 </main>
}
