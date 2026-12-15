// Portfolio guide. Text retrieval and ranking run on the device.
;(()=>{
const host=document.createElement('div')
document.body.append(host)
const ui=host.attachShadow({mode:'open'})
ui.innerHTML=`
<style>
:host{font:16px/1.48 Arial,sans-serif;color:white;letter-spacing:normal}
*{box-sizing:border-box}
[hidden]{display:none!important}
button,input,a{font:inherit;color:inherit}
button,a{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:#ffffff09;border:1px solid #ffffff26;border-radius:99px;padding:9px 15px;cursor:pointer;text-decoration:none;font-size:14px;transition:background .18s}
button:hover,a:hover{background:#693fc4}
:focus-visible{outline:3px solid #c5aeff;outline-offset:3px}
#launch{position:fixed;z-index:120;bottom:calc(18px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:linear-gradient(115deg,#34205bfa,#110e1bfa);border-color:#bb98ff80;box-shadow:0 6px 26px #07020ec9,0 0 21px #8641ff38;white-space:nowrap;font-weight:600;height:46px;padding:0 18px}
#launch:hover{background:#4d2988}
.wave{display:inline-flex;gap:3px;align-items:center;height:26px}
i{display:block;width:3px;border-radius:5px;background:linear-gradient(#f2daff,#9958ff);height:9px}
i:nth-child(2n){height:18px}i:nth-child(3){height:25px}
dialog{width:min(436px,94vw);max-height:90vh;max-height:90dvh;overscroll-behavior:contain;padding:24px;color:#fff;border-radius:28px;border:1px solid #c9adff50;background:radial-gradient(ellipse at 44% -25%,#452483,transparent 62%),#100e18;box-shadow:0 28px 90px #000b}
dialog::backdrop{background:#04020ac9;backdrop-filter:blur(8px)}
header,form,.row{display:flex;align-items:center;gap:9px}
header{justify-content:space-between}
strong{display:flex;align-items:center;gap:10px;font-size:19px;letter-spacing:-.6px}
.round{padding:0;width:44px;height:44px;flex:none;font-size:24px}
#q{color:#c5a4ff;margin:16px 0 5px;font-size:14px;overflow-wrap:anywhere}
#answer{font-size:19px;line-height:1.44;margin:9px 0 18px;overflow-wrap:anywhere;letter-spacing:-.3px}
.row{flex-wrap:wrap}
#go,#mic{background:#e7d9ff;color:#210c3e;font-weight:bold}
#mic:hover,#go:hover{background:white}
#topics{margin:24px 0 16px;gap:6px}
#topics button{font-size:13px;padding:8px 12px}
form{border:1px solid #ffffff30;padding:6px;border-radius:30px;background:#07060c;gap:4px}
form:focus-within{border-color:#b395fc}
input{background:none;border:0;min-width:0;width:100%;padding-left:10px;outline:none!important}
#status{margin:12px 0 0;color:#c6bbd8;font-size:13px}
#privacy{margin:6px 0 0;color:#b5abc4;font-size:12px}
svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#mic[aria-pressed=true]{background:#ffb8cf}
@media(prefers-reduced-motion:no-preference){
 dialog[open]{animation:rise .32s ease-out}
 .busy i,#launch:hover i{animation:pulse .62s ease-in-out infinite alternate}
 .busy i:nth-child(2n),#launch:hover i:nth-child(2n){animation-delay:-.4s}
 @keyframes rise{from{opacity:0;transform:translateY(18px) scale(.97)}}
 @keyframes pulse{from{transform:scaleY(.3)}to{transform:scaleY(1.16)}}
}
@media(max-width:540px){dialog{padding:18px}#launch{padding:0;width:46px}#launch span:last-child{display:none}}
@media print{#launch,dialog{display:none}}
#share{margin-top:15px;color:#dcceff;border-color:#a77cff77}
#review{display:block;border:0;border-radius:0;background:none;padding:0}
#review label{display:block;margin:12px 0;font-size:14px}
#review textarea,#review input[type=email]{display:block;width:100%;margin-top:6px;border:1px solid #7d659f;border-radius:13px;background:#090811;padding:12px;color:white;font:16px/1.35 Arial,sans-serif;resize:vertical}
#review input[type=email]:focus{border-color:#e1ccff}
#review input[type=checkbox]{width:18px;height:18px;vertical-align:middle;accent-color:#af88ff}
#review p{font-size:14px;color:#d9cdef}
#confirm{background:#e7d9ff;color:#1d0736}
#confirm:disabled{opacity:.5;cursor:wait}
</style>
<button id="launch" aria-label="Ask AI about Naman" aria-haspopup="dialog"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span>Ask AI</span></button>
<dialog aria-labelledby="name">
<header><strong id="name">Portfolio assistant</strong><button class="round" id="close" aria-label="Close assistant" autofocus>×</button></header>
<div id="chat"><div id="q" hidden></div>
<div id="answer" aria-live="polite">Hi! I’m Naman’s AI guide. Ask me about his projects, skills or experience.</div>
<div class="row"><a id="go" hidden></a><button id="read">Read aloud</button></div>
<div id="topics" class="row"><button>Projects</button><button>Tech stack</button><button>Experience</button><button>Contact</button><button id="more" hidden>Tell me more</button></div>
<form><input aria-label="Your question" placeholder="Ask about Naman…" maxlength="260" autocomplete="off">
<button class="round" type="submit" aria-label="Send question"><svg viewBox="0 0 24 24"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button>
<button class="round" type="button" id="mic" aria-label="Start voice input" aria-pressed="false"><svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4M9 22h6"/></svg></button></form>
<p id="status" role="status"></p><p id="privacy">Your browser may send audio to its speech service. Only messages you choose to share go to Naman.</p>
<button id="share">Share an inquiry with Naman ↗</button></div>
<form id="review" hidden>
<h3>Send Naman a message</h3>
<p>Review your message first. Leave out passwords, payment details and other sensitive information.</p>
<label>Message<textarea id="message" rows="4" maxlength="400" required></textarea></label>
<label>Reply email (optional)<input type="email" id="reply" maxlength="120" placeholder="you@example.com"></label>
<label id="permission" hidden><input id="consent" type="checkbox"> Send this message and any email I entered to Naman via WhatsApp.</label>
<div class="row"><button type="button" id="back">Back</button><button id="confirm" hidden>Send via WhatsApp</button><a id="email" hidden>Open email app ↗</a></div>
<p id="notice" role="status"></p>
</form>
</dialog>`
const $=s=>ui.querySelector(s), dialog=$('dialog'), mic=$('#mic'), input=$('input'), read=$('#read'), go=$('#go'), answer=$('#answer')
$('#name').prepend($('.wave').cloneNode(true))
const text=node=>node?.textContent.trim()||''
function portfolio(){
 const entries=[]
 function add(id,title,aliases,reply,target='#'+id,card=null){
  entries.push({id,title,aliases,reply,target,card})
 }
 const names=id=>Array.from(document.querySelectorAll('#'+id+' .caption h3'),text).join(', ')
 add('about','About Naman','hello hey hi introduction who is naman lahariya yourself bio location based lives hometown developer profile about him','Naman Lahariya is a full-stack developer and AI systems engineer based in Gwalior. He studies Mathematics and Computing at MITS Gwalior.')
 add('work','Projects','project projects work portfolio apps built build made developed showcase best recent','Naman’s projects include '+names('work')+'. Ask about any one of them.')
 add('roles','Roles','roles specialization expertise services what can he do','His main areas are '+names('roles')+'.')
 add('experience','Experience','internship internships intern job career employment companies worked professional background','Naman’s experience includes '+names('experience')+'. Ask about a company to hear what he did there.')
 add('education','Education','school studying study degree qualification university mits college btech graduation graduate course academic year mathematics computing','Naman is pursuing a B.Tech in Mathematics and Computing at MITS Gwalior, from 2025 to 2029, with graduation expected in 2029.')
 add('contact','Contact','contact email mail reach hire collaborate hiring available opportunities get in touch phone number','Naman is open to full-stack, applied AI and cloud engineering opportunities. Email him at '+text(document.querySelector('#contact a[href^="mailto:"]'))+'.')
 add('resume','Résumé','resume cv curriculum vitae download','Open Naman’s résumé for his education, projects and experience.','resume.html')
 for(const name of ['LinkedIn','GitHub']){
  const a=Array.from(document.querySelectorAll('#contact a')).find(a=>text(a)===name)
  if(a)add(name,name,name==='GitHub'?'git hub repository repositories':'linked in social profile','You can find Naman on '+name+' at '+a.href,a.href)
 }
 add('stack','Tech stack','tools technologies skills programming languages frameworks tech stack software knows uses','Naman works with Python, C++, JavaScript and TypeScript. He uses React and Node.js for web development, and PyTorch and OpenCV for AI projects.')
 for(const row of document.querySelectorAll('#stack .category')){
  const tools=Array.from(row.querySelectorAll('.chips span'),text).join(', ')
  add('stack',text(row.querySelector('h3')),tools,'In '+text(row.querySelector('h3'))+', Naman lists '+tools+'.')
 }
 const synonyms={'Namsify':'music streaming nams ify nam sify','C3S':'c 3 s c three s campus safety','Clix Hub':'clicks hub clixhub','Tank Optimiser':'tank optimizer water tank calculator','CleanUp App':'clean up waste management','FlyRank AI':'fly rank','InAmigos Foundation':'in amigos'}
 for(const card of document.querySelectorAll('.deck .shot')){
  const title=text(card.querySelector('.caption h3')),copy=card.querySelector('.caption p').cloneNode(true)
  copy.querySelector('br')?.replaceWith('. ')
  const id=card.closest('.deck').id
  const prefix=id==='experience'?title+' ('+text(card.querySelector('small'))+') — ':title+' — '
  add(id,title,synonyms[title]||'',prefix+text(copy),'#'+id,card)
 }
 const certs=[...document.querySelectorAll('#certificates .certbody')]
 add('certificates','Certificates','certifications certificate credentials awards achievements events hackathons','There are '+certs.length+' certificates and event records, including '+certs.slice(0,3).map(c=>text(c.querySelector('h3'))).join(', ')+'.')
 for(const c of certs)add('certificates',text(c.querySelector('h3')),text(c.querySelector('b')),text(c.querySelector('h3'))+' — '+text(c.querySelector('small'))+'. '+text(c.querySelector('p')),c.closest('a').getAttribute('href'))
 const latest=document.querySelector('#updates a')
 add('posts','Latest posts','post posts published updates news blog latest linkedin post',latest?text(latest.querySelector('h3'))+'. '+text(latest.querySelector('p')):'See Naman’s recent public LinkedIn updates in Latest posts.')
 return entries
}
// A nearest-neighbour text classifier with inverse document frequencies.
// Boost exact entities and aliases so a project outranks a generic topic.
function classify(question,entries){
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]s\b/g,'').replace(/[^a-z0-9+]+/g,' ').trim()
 const ignore=new Set('a the and for of to get an what who how when where which are is he his she him it in has have on show tell me about can could you do does did give please i want see open visit take go more know your my s any some naman lahariya'.split(' '))
 const words=s=>[...new Set(normalize(s).split(' ').filter(w=>w&&!ignore.has(w)))]
 const q=normalize(question), tokens=words(q)
 if(/^(what does he do|tell me about him|about|about him)$/.test(q))return entries[0]
 if(!tokens.length)return /\b(naman|lahariya|who)\b/.test(q)?entries[0]:null
 const df=new Map()
 const samples=entries.map(e=>{
  const v=new Map()
  for(const [s,w] of [[e.reply,.42],[e.aliases,1.5],[e.title,2]])for(const t of words(s))v.set(t,w)
  for(const t of v.keys())df.set(t,(df.get(t)||0)+1)
  return v
 })
 let best=null,score=0
 entries.forEach((e,i)=>{
  const title=normalize(e.title)
  const exact=(' '+q+' ').includes(' '+title+' ')
  let rank=exact?(e.card||e.target.endsWith('.jpg')?12:5):0
  for(const t of tokens)rank+=(samples[i].get(t)||0)*Math.log(1+entries.length/(df.get(t)||1))
  if(rank>score){best=e;score=rank}
 })
 return score>=2.1?best:null
}
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
const synth=window.speechSynthesis
let voice=null,utterance=null,timeout,selected=null
const ready=Recognition?'Tap the mic to ask in English, or type.':'Voice input unavailable here. Type a question.'
const status=message=>{$('#status').textContent=message}
status(ready)
mic.hidden=!Recognition
$('#privacy').hidden=!Recognition
read.hidden=!synth||!window.SpeechSynthesisUtterance
function idle(){
 dialog.classList.remove('busy')
 mic.setAttribute('aria-pressed','false')
 mic.setAttribute('aria-label','Start voice input')
 read.textContent='Read aloud'
 clearTimeout(timeout)
 status(ready)
}
function stop(){
 const active=voice
 voice=null
 if(active)active.abort()
 if(utterance){utterance=null;synth.cancel()}
 idle()
}
function listen(){
 if(voice){stop();return}
 stop()
 try{
  const r=voice=new Recognition()
  r.lang='en-IN';r.continuous=false;r.interimResults=false
  mic.setAttribute('aria-pressed','true')
  mic.setAttribute('aria-label','Stop voice input')
  dialog.classList.add('busy')
  status('Listening… Tap the mic again to cancel.')
  r.onresult=event=>{
   if(voice!==r)return
   const question=event.results[0][0].transcript
   ask(question,true)
  }
  r.onerror=event=>{
   if(voice!==r)return
   voice=null;idle()
   status(event.error==='not-allowed'?'Microphone access blocked. You can type instead.':'Couldn’t hear that. Try again or type a question.')
  }
  r.onend=()=>{if(voice===r){voice=null;idle()}}
  timeout=setTimeout(()=>{stop();status('Listening timed out. Tap to retry.')},18000)
  r.start()
 }catch{voice=null;idle();status('Voice input unavailable. Please type instead.')}
}
function speak(){
 if(utterance){stop();return}
 stop()
 if(read.hidden)return
 try{
  const u=utterance=new SpeechSynthesisUtterance(text(answer))
  u.lang='en-IN'
  u.onend=()=>{if(utterance===u){utterance=null;idle()}}
  u.onerror=()=>{if(utterance===u){utterance=null;idle();status('Audio unavailable. Read the answer above.')}}
  read.textContent='Stop audio'
  dialog.classList.add('busy')
  status('Speaking…')
  synth.speak(u)
 }catch{utterance=null;idle();status('Audio unavailable. Read the answer above.')}
}
function ask(question,spoken=false){
 stop()
 question=question.trim().slice(0,260)
 if(!question){input.focus();return}
 input.value=''
 $('#q').hidden=false
 $('#q').textContent=question
 const entries=portfolio()
 const followUp=selected&&/^(more|details|tell me more|open it|show me more)[.!?]*$/i.test(question)
 let result=followUp?selected:classify(question,entries)
 if(/^(who are you|what is your name|help|what can you do)[?.!]*$/i.test(question))result={title:'About Naman',target:'#about',reply:'I’m Naman’s portfolio assistant. I can explain his projects, find skills and internships, and point you to his résumé or contact details.'}
 const ref=result?.card?.querySelector('.expand')?.dataset.info
 const detail=ref?Array.from(document.getElementById(ref)?.content.querySelectorAll('p')||[],text).join(' '):''
 $('#more').hidden=!detail||!!followUp
 if(followUp&&detail)result={...result,reply:detail}
 selected=result
 answer.textContent=result?.reply||'I couldn’t match that to Naman’s portfolio. Try “What is Namsify?” or “Where did he intern?”'
 go.hidden=!result
 if(result){
  go.href=result.target
  go.textContent='View '+result.title+' ↗'
 }
 dialog.scrollTop=0
 if(spoken)speak()
}
go.onclick=event=>{
 if(!selected)return
 const {card,id}=selected
 stop();dialog.close()
 if(!card)return
 event.preventDefault()
 const deck=document.getElementById(id)
 const index=[...deck.querySelectorAll('.shot')].indexOf(card)
 const step=deck.classList.contains('pinned')?Math.round(deck.querySelector('.stage').offsetHeight*.69):0
 if(!step){
  const current=Number(deck.querySelector('output').textContent.split('/')[0])-1
  const buttons=deck.querySelectorAll('.controls button')
  for(let n=0;n<Math.abs(index-current);n++)buttons[Number(index>current)].click()
 }
 window.scrollTo({top:scrollY+deck.getBoundingClientRect().top+step*index,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
$('#launch').onclick=()=>dialog.showModal()
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{stop();resetInquiry();input.value='';selected=null;$('#more').hidden=true;$('#q').hidden=true;$('#q').textContent='';go.hidden=true;answer.textContent=greeting})
const endpoint='https://naman-portfolio-inquiries.onrender.com'
const review=$('#review'),confirmSend=$('#confirm'),notice=$('#notice'),message=$('#message'),reply=$('#reply'),consent=$('#consent')
let session=0
function resetInquiry(){
 session++
 review.reset()
 review.hidden=true
 $('#chat').hidden=false
 $('#email').hidden=confirmSend.hidden=$('#permission').hidden=true
 $('#email').removeAttribute('href')
 confirmSend.disabled=message.disabled=reply.disabled=consent.disabled=consent.required=false
 notice.textContent=''
}
function fallback(){
 $('#email').href=document.querySelector('#contact a[href^="mailto:"]').href
 confirmSend.hidden=$('#permission').hidden=true
 consent.required=false
 $('#email').hidden=false
 notice.textContent='WhatsApp delivery is unavailable. Nothing was sent. You can review and send this inquiry in your email app.'
}
$('#email').onclick=e=>{
 if(!message.value.trim()||!review.reportValidity()){e.preventDefault();return}
 const address=document.querySelector('#contact a[href^="mailto:"]').href
 $('#email').href=address+'?subject=Portfolio%20inquiry&body='+encodeURIComponent(message.value.trim()+(reply.value?'\nReply to '+reply.value:''))
}
$('#back').onclick=()=>{resetInquiry();$('#share').focus()}
$('#share').onclick=async()=>{
 stop()
 resetInquiry()
 const key=session
 $('#chat').hidden=true
 review.hidden=false
 message.value=input.value.trim()||text($('#q'))
 dialog.scrollTop=0
 message.focus()
 notice.textContent='Checking WhatsApp availability…'
 try{
  const res=await fetch(endpoint+'/ready',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
  if(session!==key)return
  if(!res.ok)return fallback()
  confirmSend.hidden=$('#permission').hidden=false
  consent.required=true
  notice.textContent=''
 }catch{if(session===key)fallback()}
}
review.onsubmit=async e=>{
 e.preventDefault()
 if(confirmSend.hidden||confirmSend.disabled||!consent.checked||!review.reportValidity())return
 if(!message.value.trim()){notice.textContent='Enter a message first.';return}
 const key=session
 const body=JSON.stringify({id:crypto.randomUUID(),message:message.value.trim(),contact:reply.value.trim(),consent:true})
 confirmSend.disabled=message.disabled=reply.disabled=consent.disabled=true
 notice.textContent='Submitting your inquiry…'
 try{
  const res=await fetch(endpoint+'/query',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',body,signal:AbortSignal.timeout(20000)})
  if(key!==session)return
  if(res.status===202){
   notice.textContent='WhatsApp accepted your inquiry for delivery.'
   confirmSend.hidden=true
   return
  }
  if(res.status===429||res.status===503){
   message.disabled=reply.disabled=false
   fallback()
   return
  }
  if(res.status===400){
   confirmSend.disabled=message.disabled=reply.disabled=consent.disabled=false
   notice.textContent='Check the message and reply email, then try again.'
   return
  }
  throw Error()
 }catch{
  if(key===session)notice.textContent='Delivery is unconfirmed. Please avoid sending a duplicate.'
 }
}
const greeting=text(answer)
dialog.addEventListener('click',e=>{if(e.target===dialog){
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
}})
$('form').onsubmit=e=>{e.preventDefault();ask(input.value)}
$('#topics').onclick=e=>{if(e.target.tagName==='BUTTON')ask(text(e.target))}
mic.onclick=listen
read.onclick=speak
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
window.addEventListener('pagehide',stop)
})()
