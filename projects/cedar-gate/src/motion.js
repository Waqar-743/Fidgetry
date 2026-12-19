export function createScene(canvas){
 const ctx=canvas.getContext('2d'), art=new Image()
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ready=false,frame=0
 let time=0,level=.55,boost=false,id,last=0,w,h
 const {sin,cos}=Math
 function resize(){
  const d=Math.min(2,devicePixelRatio)
  canvas.width=w=Math.round(canvas.clientWidth*d)
  canvas.height=h=Math.round(canvas.clientHeight*d)
  if(ready)draw()
 }
 function draw(){
  const portrait=w<h
  const H=Math.max(w*941/1672,h),W=H*1672/941
  const x=(w-W)*0.76,y=(h-H)*(portrait?1:.55)
  ctx.setTransform(1,0,0,1,0,0)
  if(y>0)ctx.drawImage(art,0,0,1672,12,x,0,W,y+2)
  ctx.setTransform(W/1672,0,0,H/941,x,y)
  ctx.drawImage(art,0,0)
  ctx.globalCompositeOperation='screen'
  for(let j=0;j<9;j++){
   const a=1040+j*58+sin(time*.32+j)*35
   const grad=ctx.createLinearGradient(a,0,a-590,740)
   grad.addColorStop(0,'#fffac5');grad.addColorStop(1,'transparent')
   ctx.globalAlpha=level*(.18+.09*sin(time+j))
   ctx.fillStyle=grad
   ctx.beginPath();ctx.moveTo(a,0);ctx.lineTo(a+8+j*3,0);ctx.lineTo(a-540,740);ctx.lineTo(a-710,740);ctx.fill()
  }
  ctx.globalCompositeOperation='source-over'
  for(let j=0;j<(boost?170:115);j++){
   const leaf=j>=85,u=time*(.6+j%7*.08)+j*34
   ctx.save()
   ctx.translate((j*113+sin(u)*54+time*11)%1730-30,(j*97+time*(leaf?45:9))%990-25)
   ctx.rotate(u);ctx.globalAlpha=leaf?.86:.3+.28*sin(u)
   ctx.fillStyle=leaf?['#aaca42','#dcea73','#7eaf37'][j%3]:'#fff8b4'
   ctx.beginPath();ctx.ellipse(0,0,leaf?9:2,leaf?4*Math.abs(cos(u)):2,0,0,7);ctx.fill()
   ctx.restore()
  }
 }
 function tick(now){
  if(last)time+=Math.min(.05,(now-last)/1000)
  last=now;frame++;draw();id=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(id);last=0
  if(ready&&!document.hidden&&!paused)id=requestAnimationFrame(tick)
 }
 art.onload=()=>{ready=true;resize();sync()}
 art.src=import.meta.env.BASE_URL+'art/view.webp'
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',sync)
 return {getState:()=>({ready,paused,frame}),pause(value){paused=value;sync()},
 adjust(v){level=v;if(ready)draw()},toggle(v){boost=v;if(ready)draw()},
 destroy(){art.onload=null;cancelAnimationFrame(id);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync)}}
}

