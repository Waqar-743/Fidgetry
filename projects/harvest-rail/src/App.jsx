import {useEffect,useRef,useState} from 'react'
import {createScene} from './motion'

const stops=[["Rice fields","Watch the grain turn gold as the afternoon local rolls past."],["Foothills","Beyond the village, the line curves toward the snowfields."]]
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
 <header><strong><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3"><path d="M8 28V10Q8 5 14 5H26Q32 5 32 10V28ZM8 19H32M20 5V19M14 28L7 36M26 28L33 36M12 33H28M13 24H16M24 24H27"/></svg>Harvest Rail</strong>
 <nav>{stops.map(([name],j)=><button key={name} onClick={()=>open(j)}>{name}</button>)}</nav></header>
 <article><small>Local service   /   01</small><h1>The slow line.</h1><p>Through golden fields and foothill villages, take the long way home.</p><button className="cta" onClick={()=>open(0)}>Ride the line <span>↗</span></button></article>
 <footer><button aria-label={paused?'Play':'Pause'} onClick={()=>{scene.current.pause(!paused);pause(!paused)}}>{paused?'▶':'Ⅱ'}</button>
 <label>Wind<input type="range" defaultValue="55" aria-label="Wind" onChange={e=>scene.current.adjust(e.target.value/100)}/></label>
 <button aria-pressed={active} onClick={()=>{scene.current.toggle(!active);setActive(!active)}}>Express</button></footer>
 <dialog ref={dialog}><button className="close" aria-label="Close" onClick={()=>dialog.current.close()}>×</button><small>Harvest Rail / 0{stop+1}</small><h2>{stops[stop][0]}</h2><p>{stops[stop][1]}</p><button onClick={()=>select(1-stop)}>{stops[1-stop][0]} →</button></dialog>
 </main>
}
