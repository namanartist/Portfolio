;(()=>{
const el=id=>document.getElementById(id),box=el('orbit'),screen=box.querySelector('canvas'),pen=screen.getContext('2d'),bar=box.querySelector('.meter i')
if(!pen||!box.showModal)return
let state,W,H,unit,base,rad,origin,frame,previous,elapsed,travel,height,speed,obstacles,score,best=0,age,buffer
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),tau=Math.PI*2
const stars=Array.from({length:340},()=>[Math.random(),Math.random(),Math.random()])
try{best=Number(localStorage.getItem('nl-orbit'))||0}catch{}
const digits=n=>String(n).padStart(3,'0')
function resize(){
 W=box.clientWidth;H=box.clientHeight
 const d=Math.min(1.35,devicePixelRatio,1280/W)
 screen.width=W*d;screen.height=H*d;pen.setTransform(d,0,0,d,0,0)
 unit=Math.min(W/12,H/12,82);base=H*.777;rad=unit*.31;origin=W*.18
}
function change(s){
 state=box.dataset.state=s;elapsed=0
 el('signal').textContent=s==='boot'?'Initializing':s==='lost'?'Run complete':'Naman Lahariya  /  Arcade'
 el('status').textContent=({ready:'Ready',run:'Tap to jump',lost:'Score '+score,warp:'Entering',boot:'Initializing'})[s]
 el('points').textContent=digits(score);el('best').textContent=digits(best)
 bar.style.transform='scaleX('+(s==='boot'||s==='run'?0:1)+')'
 if(s==='lost'){
 el('play').innerHTML='Retry';el('hint').textContent='You cleared '+score+' of 8 crystals. Try again or enter the portfolio.'
 el('play').focus({preventScroll:true})
 }
}
function open(){
 box.showModal();resize();score=age=travel=height=speed=buffer=0;obstacles=[]
 el('play').textContent='Play game';el('hint').textContent='Tap or press Space to jump over 8 crystals.'
 change(reduced.matches?'ready':'boot');previous=performance.now()
 frame=requestAnimationFrame(loop)
}
function close(){
 cancelAnimationFrame(frame);box.close()
 window.scrollTo({top:0,behavior:'instant'});window.dispatchEvent(new Event('resize'))
}
function enter(){
 if(reduced.matches)return close()
 if(state==='warp')return
 change('warp');setTimeout(()=>{if(box.open&&state==='warp')close()},1320)
}
function start(){
 if(state==='warp'||state==='run')return
 score=travel=height=speed=buffer=0;obstacles=[]
 let t=1.8
 for(let i=0;i<8;i++){
 obstacles.push({time:t,size:.82+Math.random()*.42,done:false})
 t+=1.52-i*.058+Math.random()*.3
 }
 change('run')
}
function jump(){if(state==='run')buffer=.13;else if(state!=='warp')start()}
function advance(dt){
 elapsed+=dt;age+=dt
 if(state==='boot'){
 const v=Math.min(1,elapsed/1.75)
 el('status').textContent='Initializing '+Math.floor(v*100)+'%'
 bar.style.transform='scaleX('+v+')'
 if(v===1)change('ready')
 }
 if(state!=='run')return
 if(buffer>0&&height<=0){speed=10.6;buffer=0}
 buffer-=dt;height=Math.max(0,height+speed*dt-13*dt*dt);speed-=26*dt
 if(height===0)speed=0
 travel+=dt*7
 for(const o of obstacles){
 if(o.done)continue
 const gap=(o.time-elapsed)*(W/unit*.46+2.8)
 o.x=origin+gap*unit
 if(Math.abs(gap)<.5&&height<o.size*(1-Math.abs(gap)*1.5)){change('lost');return}
 if(gap<-.52){
 o.done=true;score++;el('points').textContent=digits(score);bar.style.transform='scaleX('+score/8+')'
 if(score>best){best=score;el('best').textContent=digits(best);try{localStorage.setItem('nl-orbit',best)}catch{}}
 if(score===8){enter();return}
 }
 }
}
function disk(x,y,r,c){
 pen.fillStyle=c;pen.beginPath();pen.arc(x,y,r,0,tau);pen.fill()
}
function poly(points,color){
 pen.beginPath();for(const [x,y] of points)pen.lineTo(x,y);pen.closePath();pen.fillStyle=color;pen.fill()
}
function paint(){
 const warp=state==='warp'?Math.min(1,elapsed/1.1)**3:0
 const mid=W/2,cy=H*.408,t=reduced.matches?0:age,R=Math.min(H*.287,W*.38)*(1+warp*6)
 const sky=pen.createLinearGradient(0,0,0,base)
 sky.addColorStop(0,'#030209');sky.addColorStop(.52,'#180b36');sky.addColorStop(.86,'#803be2');sky.addColorStop(1,'#f1afff')
 pen.fillStyle=sky;pen.fillRect(0,0,W,H)
 for(let [a,b,z] of stars){
 const x=((a+1-(travel*.006*z+t*.002*z)%1)%1)*W,y=b*H
 pen.fillStyle='#f2e1ff';pen.globalAlpha=.55+.36*Math.sin(t*2+z*60);pen.fillRect(x,y,.6+z*1.4,.6+z*1.4)
 }
 pen.globalAlpha=1
 const halo=pen.createRadialGradient(mid,cy,R*.97,mid,cy,R*1.65)
 halo.addColorStop(0,'#fff');halo.addColorStop(.06,'#d5abff');halo.addColorStop(.18,'#8b32ffbb');halo.addColorStop(1,'#6215ff00')
 disk(mid,cy,R*1.65,halo)
 const orb=pen.createLinearGradient(0,cy-R,0,cy+R)
 orb.addColorStop(0,'#020108');orb.addColorStop(.7,'#100625');orb.addColorStop(1,'#572094')
 disk(mid,cy,R,orb)
 for(let j=0;j<6;j++){
 pen.beginPath();pen.ellipse(mid,cy,R*(1.11+j*.042),R*(1.02+j*.009),t*.08+j*.56,0,tau)
 pen.strokeStyle='#e6beff55';pen.lineWidth=.8;pen.stroke()
 const a=t*(.28+j*.02)+j*2.5
 disk(mid+R*1.02*Math.cos(a),cy+R*1.02*Math.sin(a),1.7,'white')
 }
 for(let j=0;j<4;j++){
 const path=[[0,base]],offset=(travel*.4+t*.12)*(1+j*j*.32)
 for(let i=0;i<=W+6;i+=6){
 const n=i/unit+offset
 const y=base-unit*(.36+(3-j)*.26+(.65+.24*Math.sin(n*1.9))*Math.abs(Math.sin(n*.78+j*2))+.09*Math.sin(n*9)+.06*Math.sin(n*19))
 path.push([i,y])
 }
 path.push([W,base]);poly(path,['#522690','#321860','#1b0c39','#0c061f'][j])
 }
 pen.fillStyle='#080511';pen.fillRect(0,base,W,H-base)
 pen.strokeStyle='#ac67ff42';pen.beginPath()
 for(let i=-28;i<=28;i++){
 const x=mid+(i-(travel%1))*unit
 pen.moveTo(x,base);pen.lineTo(mid+(x-mid)*2.6,H)
 }
 for(let i=0;i<10;i++){let y=base+(H-base)*(i/10)**2;pen.moveTo(0,y);pen.lineTo(W,y)}
 pen.stroke();pen.shadowColor='#bb5bff';pen.shadowBlur=5;pen.fillStyle='#f3cfff';pen.fillRect(0,base,W,2)
 for(const o of obstacles){
 let x=o.x,k=unit*.36,y=base-unit*o.size
 if(!Number.isFinite(x)||x< -k||x>W+k)continue
 pen.shadowColor='#ff278d';poly([[x-k,base],[x,y],[x+k,base]],'#ff5294');poly([[x,base],[x,y],[x+k,base]],'#ffdae9')
 }
 const y=base-rad-height*unit
 pen.shadowColor='#75eaff'
 const tail=pen.createLinearGradient(0,0,origin,0);tail.addColorStop(0,'#69ddff00');tail.addColorStop(1,'#9ff')
 poly([[origin,y-rad*.6],[0,y+height*unit*.4],[origin,y+rad*.6]],tail)
 disk(origin,y,rad,'#62edff');disk(origin,y,rad*.73,'white');pen.shadowBlur=0
 if(state==='warp'){
 for(let [a,b,z] of stars){
 const x=(a-.5)*W*2,y=(b-.5)*H*2,k=(z+t*.8)%1
 pen.beginPath();pen.moveTo(mid+x*k,cy+y*k);pen.lineTo(mid+x*(k+warp*.55),cy+y*(k+warp*.55));pen.strokeStyle='#f2deffbb';pen.stroke()
 }
 }
}
function loop(now){
 if(!box.open)return
 const delta=Math.max(0,Math.min(.14,(now-previous)/1000));previous=now
 for(let i=0;i<8;i++)advance(delta/8)
 if(box.open){paint();frame=requestAnimationFrame(loop)}
}
box.oncancel=e=>{e.preventDefault();close()}
box.onkeydown=e=>{
 if(e.code==='Space'||e.code==='ArrowUp'){
 if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&state!=='run')return
 e.preventDefault();if(!e.repeat)jump()
 }
}
screen.onpointerdown=e=>{e.preventDefault();jump()}
el('play').onclick=start;el('enter').onclick=enter;el('bypass').onclick=close
el('replay').hidden=false;el('replay').onclick=open
window.addEventListener('resize',()=>{if(box.open)resize()})
if(!location.hash||location.hash==='#home')open()
})()
