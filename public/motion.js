const $=s=>document.querySelector(s),menu=$('#menu'),nav=$('nav')
menu.onclick=()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open);menu.innerHTML=open?'×':'<b></b>'}
nav.onclick=()=>{if(nav.classList.contains('open'))menu.click()}
document.onkeydown=e=>{if(e.key==='Escape'&&nav.classList.contains('open'))menu.click()}
let ctx
$('#audio').onclick=async()=>{
 if(!ctx){
 ctx=new AudioContext()
 for(let f of [110,164.81,220.35,277.18,329.6,440.4]){
 let o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createOscillator(),v=ctx.createGain()
 o.frequency.value=f;g.gain.value=.018;v.gain.value=.014;l.frequency.value=.05+Math.random()*.11;l.connect(v).connect(g.gain);o.connect(g).connect(ctx.destination);o.start();l.start()
 }}
 let on=!$('#audio').classList.contains('playing')
 await (on?ctx.resume():ctx.suspend());$('#audio').classList.toggle('playing',on);$('#label').textContent=on?'Sound on':'Sound off';$('#audio').setAttribute('aria-pressed',on)
}
const {sin,cos,PI,random:r}=Math
const c=$('canvas'),g=c.getContext('2d'),preference=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,d,R,x,y,stars,phase=0,last=0,mouse=0,tilt=0
const portrait=$('.portrait')
function size(){
 w=c.clientWidth;h=c.clientHeight;d=Math.min(devicePixelRatio,1.6);c.width=w*d;c.height=h*d
 let small=w<=760,top=copy.offsetTop+copy.offsetHeight
 x=w*(small?.5:.742);y=small?(top+h-50)/2:h*.51;R=small?Math.min(.347*w,(h-top-54)*.376):Math.min(.174*w,h*.282)
 Object.assign(portrait.style,{left:x+'px',top:y+'px',width:(2.05*R)+'px'})
 stars=Array.from({length:small?750:1600},()=>[r()*w,r()*h,r()**4*1.8+.34,r()])
 travel=scene.offsetHeight-h
 c.style.transformOrigin=x+'px '+y+'px'
 updateScene()
 draw()
}
function draw(){
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter'
 for(let [u,v,s,b] of stars){
 g.fillStyle='#bc95ff';g.globalAlpha=(.48+.26*sin(phase*5+b*30))*Math.max(.09,1-Math.hypot(x-u,y-v)/(R*2.35));g.fillRect(u,v,s,s)
 }
 g.globalAlpha=1;g.translate(x,y);g.rotate(-.45+tilt);g.scale(R,R)
 const strands=w<761?105:175,N=w<761?160:260,T=PI*2,coords=[]
 for(let i=0;i<=N;i++){
 let a=i*T/N,b=3*a+phase
 coords.push([cos(a),sin(a),1.04+.072*cos(b)+.036*sin(2*a-phase),sin(b),cos(b),sin(2*a+phase),cos(2*a+phase)])
 }
 for(let j=0;j<strands;j++){
 let f=j/strands,l=f*T+phase*.48,m=cos(l),n=sin(l),k=1+.19*sin(3*l+phase)
 let light=j%29===0,bright=j%7===0
 g.strokeStyle=light?'rgba(215,187,255,.64)':bright?'rgba(138,72,255,.38)':'rgba(108,39,242,.103)'
 g.lineWidth=(light?1.05:bright?.85:.64)/R;g.beginPath()
 for(let i=0;i<=N;i++){
 let [u,v,B,S,C,A,D]=coords[i],p=m*D+n*A,q=n*D-m*A
 let rad=B+k*(.16*p+.073*S*q+.05*C*n)
 let X=u*rad+.065*q,Y=v*rad*.98+.092*q+.052*S
 if(i===0)g.moveTo(X,Y);else g.lineTo(X,Y)
 if(j%3===0 && i%2===0){
 let noise=.005+.16*Math.pow((j*17+i*33)%97/97,6),sz=(.55+1.35*((j*37+i*13)%87)/87)/R
 g.fillStyle=(i+j)%7?'#6c27b990':'#dcc1ffbf'
 g.fillRect(X+noise*sin(j*22+i*31),Y+noise*cos(j*30+i*29),sz,sz)
 }
 }
 g.stroke()
 }
}
const scene=$('.scene'),copy=$('.copy'),hero=$('.hero')
let travel=0,frame=0,dirty=true
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function updateScene(){
 const progress=travel>0?smooth((scrollY-Math.max(0,h-innerHeight))/travel):0
 const fade=smooth(progress/.63)
 const dx=(w*.5-x)*progress,dy=(h*.47-y)*progress
 const move='translate3d('+dx+'px,'+dy+'px,0)'
 portrait.style.transform='translate(-50%,-50%) '+move+' scale('+(1+progress*.36)+')'
 c.style.transform=move+' rotate('+(progress*80)+'deg) scale('+(1+progress*.41+progress**4*.36)+')'
 hero.style.setProperty('--visibility',1-fade)
 hero.style.setProperty('--shade',progress)
 hero.style.setProperty('--drift',w>760?-fade*9+'vw':'0px')
 hero.style.setProperty('--rise',-fade*9+'vh')
 hero.style.setProperty('--sink',fade*40+'px')
 for(const el of [copy,$('header'),$('.base')])el.style.pointerEvents=fade>.95?'none':''
 dirty=false
}
function loop(t){
 frame=0
 if(dirty)updateScene()
 if(document.querySelector("dialog[open]")||scrollY>=h+travel||preference.matches||document.hidden)return
 if(t-last>40){
  phase+=Math.min(80,t-last)*.00026
  tilt+=(mouse-tilt)*.08
  draw()
  last=t
 }
 frame=requestAnimationFrame(loop)
}
function schedule(){
 dirty=true
 if(!frame&&!preference.matches)frame=requestAnimationFrame(loop)
}
function setup(){
 scene.classList.toggle('active',!preference.matches)
 size()
 schedule()
}
window.addEventListener('pointermove',e=>mouse=(e.clientX/w-.5)*.26)
window.addEventListener('scroll',schedule,{passive:true})
window.addEventListener('resize',setup)
document.addEventListener('visibilitychange',schedule)
preference.addEventListener('change',setup)
setup()
