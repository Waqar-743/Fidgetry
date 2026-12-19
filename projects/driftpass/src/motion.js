export function createScene(canvas){
 const ctx=canvas.getContext('2d'), art=new Image()
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,ready=false,frame=0
 let time=0,level=.55,boost=false,id,last=0,w,h
 const {sin}=Math
 function resize(){
  const d=Math.min(2,devicePixelRatio)
  canvas.width=w=Math.round(canvas.clientWidth*d)
  canvas.height=h=Math.round(canvas.clientHeight*d)
  if(ready)draw()
 }
 function draw(){
  const portrait=w<h
  const H=Math.max(w*941/1672,h*(portrait?0.68:1)),W=H*1672/941
  const x=(w-W)*0.89,y=(h-H)*(portrait?1:.55)
  ctx.setTransform(1,0,0,1,0,0)
  if(y>0)ctx.drawImage(art,0,0,1672,12,x,0,W,y+2)
  ctx.setTransform(W/1672,0,0,H/941,x,y)
  ctx.drawImage(art,0,0)
  for(let j=0;j<6;j++){
   ctx.save()
   ctx.translate((time*10+j*337)%2200-260,410+j*32)
   ctx.scale(1,.115)
   const mist=ctx.createRadialGradient(0,0,0,0,0,250)
   mist.addColorStop(0,boost?'#ffcd7966':'#fffde44d');mist.addColorStop(1,'transparent')
   ctx.fillStyle=mist;ctx.fillRect(-250,-250,500,500);ctx.restore()
  }
  for(let j=0;j<6;j++){
   const a=(time*26+j*37)%2000-150,b=340+j*13+sin(time+j)*12
   ctx.strokeStyle='#233e47';ctx.lineWidth=2;ctx.beginPath()
   ctx.moveTo(a-9,b+5*sin(time*4+j));ctx.lineTo(a,b+3);ctx.lineTo(a+9,b+5*sin(time*4+j));ctx.stroke()
  }
  // Short horizontal strips displace the painted foreground in traveling gusts.
  for(let row=790;row<941;row+=3){
   const dx=level*(sin(time*3+row*.044)*5+sin(time*1.7+row*.09)*2)
   ctx.drawImage(art,8,row,1656,3,8+dx,row,1656,3.5)
  }
  for(let j=0;j<850;j++){
   const a=j*137%1672,b=870+j*79%115,len=12+j%54
   const bend=len*(.22+level*.65*sin(a*.016-time*3+sin(j)*.6))
   ctx.strokeStyle=['#91ab38','#f1d96d','#617627'][j%3]
   ctx.lineWidth=1+j%2;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(a,b-len*.7,a+bend,b-len);ctx.stroke()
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

