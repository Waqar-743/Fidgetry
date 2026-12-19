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
  const H=Math.max(w*941/1672,h*(portrait?0.71:1)),W=H*1672/941
  const x=(w-W)*0.59,y=(h-H)*(portrait?1:.55)
  ctx.setTransform(1,0,0,1,0,0)
  if(y>0)ctx.drawImage(art,0,0,1672,12,x,0,W,y+2)
  ctx.setTransform(W/1672,0,0,H/941,x,y)
  ctx.drawImage(art,0,0)
  for(let j=0;j<6;j++){
   ctx.save()
   ctx.translate((time*10+j*337)%2200-260,95+j*41)
   ctx.scale(1,.115)
   const mist=ctx.createRadialGradient(0,0,0,0,0,250)
   mist.addColorStop(0,boost?'#ffcd7966':'#fffde44d');mist.addColorStop(1,'transparent')
   ctx.fillStyle=mist;ctx.fillRect(-250,-250,500,500);ctx.restore()
  }
  ctx.save()
  ctx.translate((time*69+1080)%2160-450,644)
  for(let car=0;car<2;car++){
   const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
   rect('#202938',10,-14,207,10)
   for(const a of [24,151])rect('#141b25',a,-10,37,10)
   rect('#a99f90',6,-66,195,7)
   rect('#f3eee0',3,-64,200,3)
   rect('#b82021',0,-60,207,48)
   rect('#fff1cd',0,-52,207,30)
   for(let n=0;n<10;n++){
    rect('#313738',5+n*20,-50,16,22)
    rect('#567984',6+n*20,-49,13,15)
    rect('#c8e0de',6+n*20,-49,13,2)
   }
   for(const a of [24,164])rect('#792222',a,-26,1,14)
   rect('#fff7b0',201,-21,6,5)
   ctx.translate(214,0)
  }
  ctx.restore()
  // Short horizontal strips displace the painted foreground in traveling gusts.
  for(let row=790;row<941;row+=3){
   const dx=level*(sin(time*3+row*.044)*5+sin(time*1.7+row*.09)*2)
   ctx.drawImage(art,8,row,1656,3,8+dx,row,1656,3.5)
  }
  for(let j=0;j<850;j++){
   const a=j*137%1672,b=870+j*79%115,len=12+j%54
   const bend=len*(.22+level*.65*sin(a*.016-time*3+sin(j)*.6))
   ctx.strokeStyle=['#f5c036','#ffe27d','#997420'][j%3]
   ctx.lineWidth=1+j%2;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(a,b-len*.7,a+bend,b-len);ctx.stroke()
  }
 }
 function tick(now){
  if(last)time+=Math.min(.05,(now-last)/1000)*(boost?2:1)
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

