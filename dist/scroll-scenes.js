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
 // Keep the original technology list available for filtering and screen readers.
 const stack=document.querySelector('#stack'), gallery=document.querySelector('#certificates .evidence')
 if(stack && gallery){
  const style=document.createElement('style')
  style.textContent=`
   .stack-reel{display:none}
   @media screen and (prefers-reduced-motion:no-preference){
    .stack-reel{display:flex;align-items:center;gap:14px;margin:-8px 0 32px;padding:14px 0;border-block:1px solid #b087ff40}
    .stack-window{flex:1;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 5% 95%,transparent)}
    .stack-line,.stack-line>div,.stack-line span{display:flex;align-items:center;width:max-content}
    .stack-line{animation:tech-news var(--duration) linear infinite}
    .stack-line span{gap:12px;padding-right:42px;font-size:clamp(20px,2vw,32px);font-weight:700;letter-spacing:-.04em}
    .stack-line span:after{content:'✦';font-size:14px;color:#b588ff;margin-left:24px}
    .stack-reel.stopped .stack-line{animation-play-state:paused}
    .stack-reel button{width:44px;height:44px;border-radius:50%;border:1px solid #bb8fff66;color:#d8baff;display:grid;place-items:center}
    .stack-reel button:before{content:'';width:6px;height:14px;border-inline:3px solid;box-sizing:content-box}
    .stack-reel.stopped button:before{width:0;height:0;border:8px solid transparent;border-left:12px solid currentColor;translate:6px}
    @keyframes tech-news{to{transform:translateX(-50%)}}
    .roll-word{display:inline-block;white-space:nowrap}
    #certificates .paper{position:relative}
    #certificates .paper:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 30%,#e3ceff75,transparent 70%);transform:translateX(var(--glint,100%))}
    #certificates .evidence>a{transition-property:border-color,background-color,box-shadow}
   }
   @media (hover:hover){.stack-window:hover .stack-line{animation-play-state:paused}}
  `
  document.head.append(style)
  const reel=document.createElement('div')
  reel.className='stack-reel'
  reel.innerHTML='<div class="stack-window" aria-hidden="true"></div><button type="button" aria-label="Pause technology ticker"></button>'
  const toggle=reel.querySelector('button')
  toggle.onclick=()=>toggle.setAttribute('aria-label',reel.classList.toggle('stopped')?'Play technology ticker':'Pause technology ticker')
  stack.querySelector('.filters').before(reel)
  function populate(){
   const line=document.createElement('div'), group=document.createElement('div')
   line.className='stack-line'
   const rows=[...stack.querySelectorAll('.category:not([hidden])')].map(row=>[...row.querySelectorAll('.chips span')])
   // Interleave categories so the opening pass represents the whole stack.
   for(let i=0;rows.some(row=>row[i]);i++)for(const row of rows)if(row[i]){
    const chip=row[i].cloneNode(true)
    chip.removeAttribute('style')
    group.append(chip)
   }
   const original=[...group.children]
   while(group.childElementCount && group.childElementCount<12)for(const chip of original)group.append(chip.cloneNode(true))
   line.style.setProperty('--duration',group.childElementCount*2.4+'s')
   line.append(group,group.cloneNode(true))
   reel.firstChild.replaceChildren(line)
  }
  populate()
  stack.querySelector('.filters').addEventListener('click',()=>{populate();schedule()})
  for(const title of document.querySelectorAll('#stack h2,#certificates h2')){
   const words=title.firstChild.textContent.trim().split(' ')
   const fragment=document.createDocumentFragment()
   words.forEach((word,i)=>{
    const part=document.createElement('span')
    part.className='roll-word';part.textContent=word
    if(i)fragment.append(' ')
    fragment.append(part)
   })
   title.firstChild.replaceWith(fragment)
   const dot=title.querySelector('em')
   if(dot)dot.previousElementSibling.append(dot)
  }
 }
 function project(node,item,p){
  if(item.kind==='headline'){
   item.words.forEach((word,i)=>{
    const k=1-curve((p-i*.105)/(1-(item.words.length-1)*.105))
    word.style.transform=k?'perspective(700px) translateY('+k*75+'%) rotateX('+k*-70+'deg)':''
    word.style.opacity=k?String(1-k):''
   })
   return true
  }
  if(item.kind!=='certificate')return false
  const k=1-p
  node.style.transform=k?'perspective(1200px) translateY('+k*80+'px) rotateX('+k*21+'deg) scale('+(1-k*.13)+')':''
  node.style.opacity=k?String(.14+.86*p):''
  item.image.style.transform=k?'scale('+(1+k*.24)+')':''
  item.caption.style.translate=k?'0 '+k*36+'px':''
  if(k)node.style.setProperty('--glint',(p*200-100)+'%')
  else node.style.removeProperty('--glint')
  return true
 }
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
   if(item.kind==='certificate'){
    // Use layout coordinates so the changing 3D projection cannot alter its own timeline.
    let y=-scrollY
    for(let parent=node;parent;parent=parent.offsetParent)y+=parent.offsetTop
    const span=Math.min(h*.43,395)
    const col=innerWidth<700?0:(node.offsetLeft-gallery.firstElementChild.offsetLeft)/gallery.clientWidth
    const progress=curve((h-y)/span-col*.26)
    changes.push([node,item,node.contains(document.activeElement)||bottom<1?1:progress])
    continue
   }
   const range=item.kind==='headline'?Math.min(h*.37,330):Math.min(h*.24,220)
   const distance=Math.min(top+item.delay*range,h-range+bottom)
   const p=node.contains(document.activeElement)?1:curve((h-distance)/range)
   changes.push([node,item,p])
  }
  bar.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(end||1)))+')'
  for(const [node,item,p] of changes){
   if(item.p===p)continue
   item.p=p
   if(project(node,item,p))continue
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
   if(kind==="certificate"&&(!node.querySelector(".paper img")||!node.querySelector(".certbody")))return
   tracked.set(node,{kind,rise,x,y:0,delay:(i%3)*stagger})
   const item=tracked.get(node)
   if(kind==='headline')item.words=[...node.querySelectorAll('.roll-word')]
   if(kind==='certificate'){
    item.image=node.querySelector('.paper img')
    item.caption=node.querySelector('.certbody')
   }
   observer.observe(node)
  })
 }
 const portfolio=document.querySelector('.scene')
 function register(){
  if(reduced.matches||printing)return
  if(portfolio){
   watch('section .intro,.category h3,.postjump','label',18,-12)
   if(stack&&gallery){
    watch('#stack h2,#certificates h2','headline',0)
    watch('#certificates .evidence>a','certificate',0)
    watch('.stack-reel','controls',28)
   }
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
   project(node,tracked.get(node),1)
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
