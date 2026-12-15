// Scroll choreography shared by the portfolio and project pages.
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 if(!('IntersectionObserver' in window)||!Element.prototype.animate)return
 const bar=document.createElement('div')
 bar.setAttribute('aria-hidden','true')
 bar.style.cssText='pointer-events:none;position:fixed;inset:0 0 auto;height:3px;z-index:1000;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#7033ff,#ce96ff,#87dbff);box-shadow:0 0 14px #a171ff77'
 document.body.append(bar)
 const active=new Set(), tracked=new Map()
 const curve=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
 let frame=0,printing=false
 function schedule(){if(!frame&&!reduced.matches&&!printing)frame=requestAnimationFrame(draw)}
 function draw(){
  frame=0
  const h=innerHeight, end=Math.max(0,document.documentElement.scrollHeight-h)
  const bottom=Math.max(0,end-scrollY),changes=[]
  for(const node of active){
   const item=tracked.get(node)
   if(!item)continue
   const rect=node.getBoundingClientRect()
   if(!rect.height)continue
   // Remove the previous translation so the animation cannot feed back into its own progress.
   const top=rect.top-item.y-(item.kind==="card"&&item.p!==undefined?node.offsetHeight*.0275*(1-item.p):0)
   const range=Math.min(h*.24,220)
   const distance=Math.min(top+item.delay*range,h-range+bottom)
   const p=node.contains(document.activeElement)?1:curve((h-distance)/range)
   changes.push([node,item,p])
  }
  bar.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(end||1)))+')'
  for(const [node,item,p] of changes){
   if(item.p===p)continue
   item.p=p
   const k=1-p
   item.y=item.rise*k
   // Individual translate leaves hover transforms and pinned deck transforms intact.
   node.style.translate=p===1?'':(item.x*k)+'px '+item.y+'px'
   node.style.opacity=p===1?'':String(.09+.91*p)
   if(item.kind==='title')node.style.clipPath=p===1?'':'inset(-15% '+(k*65)+'% -22% -3%)'
   if(item.kind==='card')node.style.scale=p===1?'':String(1-.055*k)
  }
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const n=entry.target
   if(!tracked.has(n))continue
   if(entry.isIntersecting)active.add(n)
   else active.delete(n)
  }
  schedule()
 },{rootMargin:'260px 0px'})
 function watch(selector,kind,rise,x=0,stagger=0){
  document.querySelectorAll(selector).forEach((node,i)=>{
   if(tracked.has(node))return
   tracked.set(node,{kind,rise,x,y:0,delay:(i%3)*stagger})
   observer.observe(node)
  })
 }
 const portfolio=document.querySelector('.scene')
 function register(){
  if(reduced.matches||printing)return
  if(portfolio){
   watch('section .intro,.category h3,.postjump','label',18,-12)
   watch('section h2','title',46)
   watch('.controls,.filters,.track','controls',24)
   watch('.frames','deck',54)
   watch('#about>p,#contact .note,.row','copy',38)
   watch('.category .chips span','chip',26,0,.075)
   watch('.evidence>a','card',54,0,.095)
   watch('.actions>*','action',22,0,.09)
   watch('footer>*','action',0,-12,.07)
  }else{
   watch('h1,h2','title',30)
   watch('body>section,body>p,body>article,main>header p,main>.grid>section,main>details,main>footer','copy',28,0,.055)
  }
  schedule()
 }
 function reset(){
  observer.disconnect();active.clear()
  cancelAnimationFrame(frame);frame=0
  for(const node of tracked.keys()){
   for(const key of ['translate','opacity','clipPath','scale'])node.style[key]=''
  }
  tracked.clear();bar.hidden=reduced.matches||printing
  register()
 }
 const feed=document.getElementById('updates')
 if(feed)new MutationObserver(register).observe(feed,{childList:true})
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(document.body)
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 window.addEventListener('pageshow',schedule)
 document.addEventListener('focusin',schedule)
 document.addEventListener('focusout',schedule)
 window.addEventListener('beforeprint',()=>{printing=true;reset()})
 window.addEventListener('afterprint',()=>{printing=false;reset()})
 reduced.addEventListener('change',reset)
 reset()
})()
