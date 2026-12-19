import {useEffect,useRef,useState} from 'react'
import {createScene} from './motion'

const stops=[["The approach","Follow the lanterns up the worn stone stairs."],["The threshold","Pause beneath the gate and watch the light move through the canopy."]]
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
 <header><strong><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3"><path d="M1 6Q20 10 39 6M5 15H35M11 8L8 36M29 8L32 36M20 8V15"/></svg>Cedar Gate</strong>
 <nav>{stops.map(([name],j)=><button key={name} onClick={()=>open(j)}>{name}</button>)}</nav></header>
 <article><small>Forest walk   /   01</small><h1>Into the<br/>stillness.</h1><p>Follow the old stone path beneath the cedars, where morning light filters through the leaves.</p><button className="cta" onClick={()=>open(0)}>Begin the walk <span>↗</span></button></article>
 <footer><button aria-label={paused?'Play':'Pause'} onClick={()=>{scene.current.pause(!paused);pause(!paused)}}>{paused?'▶':'Ⅱ'}</button>
 <label>Light<input type="range" defaultValue="55" aria-label="Light" onChange={e=>scene.current.adjust(e.target.value/100)}/></label>
 <button aria-pressed={active} onClick={()=>{scene.current.toggle(!active);setActive(!active)}}>More leaves</button></footer>
 <dialog ref={dialog}><button className="close" aria-label="Close" onClick={()=>dialog.current.close()}>×</button><small>Cedar Gate / 0{stop+1}</small><h2>{stops[stop][0]}</h2><p>{stops[stop][1]}</p><button onClick={()=>select(1-stop)}>{stops[1-stop][0]} →</button></dialog>
 </main>
}
