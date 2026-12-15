;(()=>{
const decks=[...document.querySelectorAll('.deck')].map(node=>{
 const cards=[...node.querySelectorAll('.shot')],buttons=node.querySelectorAll('button'),stage=node.querySelector('.stage')
 const data={node,stage,cards,buttons,index:-1,output:node.querySelector('output'),line:node.querySelector('.track i')}
 function go(dir){
 const index=Math.max(0,Math.min(cards.length-1,data.index+dir))
 if(data.step)window.scrollTo({top:node.getBoundingClientRect().top+scrollY+data.step*index,behavior:'smooth'})
 else show(data,index)
 }
 buttons[0].onclick=()=>go(-1);buttons[1].onclick=()=>go(1)
 node.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(e.key==='ArrowLeft'?-1:1)}})
 return data
})
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function show(d,i){
 if(d.index===i)return
 d.cards.forEach((c,j)=>{c.inert=i!==j;c.style.visibility=i===j?'visible':'hidden';c.hidden=!d.step&&i!==j})
 d.index=i;d.output.textContent=(i+1)+' / '+d.cards.length
 d.output.setAttribute('aria-label',d.cards[i].querySelector('h3').textContent)
 d.buttons[0].disabled=!i;d.buttons[1].disabled=i===d.cards.length-1
 d.line.style.transform='scaleX('+((i+1)/d.cards.length)+')'
}
let pending=false
function render(){
 pending=false
 for(const d of decks){
 if(!d.step)continue
 const pos=Math.max(0,Math.min(d.cards.length-1,-d.node.getBoundingClientRect().top/d.step))
 const i=Math.round(pos),k=pos-i,amount=Math.min(1,Math.max(0,(Math.abs(k)-.19)/.31))
 show(d,i)
 const card=d.cards[i]
 card.style.setProperty('--sweep',(-k*amount*76)+'px')
 card.style.opacity=1-amount*.78
 card.style.transform='translate3d(0,'+(-k*amount*19)+'%,'+(-amount*170)+'px) rotateX('+k*amount*19+'deg)'
 card.firstElementChild.firstElementChild.style.transform='scale('+(1+amount*.22)+') rotate('+(-k*amount*15)+'deg)'
 }
}
function layout(){
 for(const d of decks){
 d.node.classList.add('pinned');d.node.style.height=''
 d.cards.forEach(c=>{c.hidden=false;c.style.removeProperty('--sweep');c.style.transform='';c.style.opacity='';c.firstElementChild.firstElementChild.style.transform=''})
 const h=d.stage.offsetHeight,idx=Math.max(0,d.index);d.index=-1
 d.step=reduce.matches||h>innerHeight+2?0:Math.round(h*.69)
 if(d.step)d.node.style.height=(h+d.step*(d.cards.length-1))+'px'
 else{d.node.classList.remove('pinned');show(d,idx)}
 }
 render()
}
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(render)}},{passive:true})
window.addEventListener('resize',layout);reduce.addEventListener('change',layout)
layout()
})()
