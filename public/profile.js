;(()=>{
 const dialog=document.querySelector('#details'),body=document.querySelector('#detailBody')
 for(const btn of document.querySelectorAll('.expand')){
  btn.onclick=()=>{
   const shot=btn.closest('.shot'),caption=shot.querySelector('.caption')
   const heading=caption.querySelector('h3').cloneNode(true)
   heading.id='detailTitle'
   const logo=shot.querySelector('.poster').firstElementChild.cloneNode(true)
   logo.style.transform=''
   const icon=document.createElement('div')
   icon.className='detailIcon';icon.append(logo)
   body.replaceChildren(icon,caption.querySelector('small').cloneNode(true),heading,caption.querySelector('p').cloneNode(true),document.getElementById(btn.dataset.info).content.cloneNode(true))
   const links=caption.querySelectorAll('.links a')
   for(const link of links)body.append(link.cloneNode(true))
   dialog.showModal();dialog.scrollTop=0
  }
 }
 document.querySelector('#dismiss').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==undefined){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
 const filters=document.querySelectorAll('.filters button')
 filters.forEach((btn,i)=>btn.onclick=()=>{
   const top=btn.getBoundingClientRect().top
   filters.forEach(b=>b.setAttribute('aria-pressed',b===btn))
   document.querySelectorAll('.category').forEach((row,j)=>row.hidden=i!==0&&i!==j+1)
   window.scrollBy({top:btn.getBoundingClientRect().top-top,behavior:"instant"})
 })
})()
document.querySelector('#details').addEventListener('close',()=>window.dispatchEvent(new Event('resize')))

;(async()=>{
 const feed=document.getElementById('updates')
 try{
  const res=await fetch('posts.json',{cache:'no-cache'})
  if(!res.ok) return
  const seen=new Set()
  for(const post of await res.json()){
   if(typeof post?.id!=='string'||!/^\d{19}$/.test(post.id)||seen.has(post.id)||![post.title,post.summary,post.topic].every(v=>typeof v==='string'&&v.trim()))continue
   seen.add(post.id)
   const a=document.createElement('a')
   a.href='https://www.linkedin.com/feed/update/urn:li:activity:'+post.id+'/'
   a.target='_blank';a.rel='noopener noreferrer'
   for(const [tag,value] of [['small',post.topic],['h3',post.title],['p',post.summary],['span','Read on LinkedIn ↗']]){
    const el=document.createElement(tag);el.textContent=value;a.append(el)
   }
   feed.append(a)
   if(seen.size===12)break
  }
  const more=document.querySelector('#loadposts')
  if(seen.size>3){
    more.hidden=false
    more.onclick=()=>{
      const open=feed.classList.toggle('all')
      more.setAttribute('aria-expanded',open)
      more.textContent=open?'Show fewer':'More posts'
      if(!open)document.getElementById('posts').scrollIntoView()
    }
  }
  window.dispatchEvent(new Event('resize'))
 }catch{ /* The permanent activity link remains usable offline from the feed. */ }
})()
