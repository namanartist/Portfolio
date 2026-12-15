import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'

const site='https://namanlahariya.in'
// Flatten whitespace for WhatsApp template body variables.
function clean(value){
 if(typeof value!=='string'||value.length>400)return ''
 return value.replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
}
export function server(env=process.env,send=fetch,now=Date.now){
 const {WA_TOKEN,WA_PHONE_ID,WA_TO,WA_TEMPLATE,WA_LANG,GRAPH_VERSION}=env
 const configured=!!(WA_TOKEN && /^\d+$/.test(WA_PHONE_ID||'') && /^[1-9]\d{7,14}$/.test(WA_TO||'') &&
  /^[a-z0-9_]+$/.test(WA_TEMPLATE||'') && /^[a-z]{2}(_[A-Z]{2})?$/.test(WA_LANG||'') && /^v\d+\.0$/.test(GRAPH_VERSION||''))
 const seen=new Map()
 let sent=[]
 return createServer(async (req,res)=>{
  const reply=status=>{res.writeHead(status);res.end()}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Access-Control-Allow-Origin',site)
  if(req.url==='/health'&&req.method==='GET')return reply(200)
  if(req.url==='/ready'&&req.method==='GET')return reply(configured?200:503)
  if(req.url!=='/query'||req.headers.origin!==site)return reply(403)
  res.setHeader('Access-Control-Allow-Methods','POST')
  res.setHeader('Access-Control-Allow-Headers','Content-Type')
  if(req.method==='OPTIONS')return reply(204)
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(400)
  if(!configured)return reply(503)
  let event
  try{
   req.setEncoding('utf8')
   let data=''
   for await(const chunk of req){
    data+=chunk
    if(data.length>3072)return reply(413)
   }
   event=JSON.parse(data)
  }catch{return reply(400)}
  const message=clean(event?.message),contact=clean(event?.contact)
  if(!event||Object.keys(event).length!==4||event.consent!==true||!message||
    typeof event.contact!=='string'||event.contact.length>120||
    (contact&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact))||
    typeof event.id!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(event.id))return reply(400)
  const time=now()
  for(const [key,expiry] of seen)if(expiry<=time)seen.delete(key)
  if(seen.has(event.id))return reply(409)
  sent=sent.filter(t=>time-t<86400000)
  if(sent.length>=100||sent.filter(t=>time-t<60000).length>=6)return reply(429)
  sent.push(time)
  seen.set(event.id,time+86400000)
  try{
   const response=await send('https://graph.facebook.com/'+GRAPH_VERSION+'/'+WA_PHONE_ID+'/messages',{
    method:'POST',headers:{Authorization:'Bearer '+WA_TOKEN,'Content-Type':'application/json'},
    signal:AbortSignal.timeout(10000),
    body:JSON.stringify({messaging_product:'whatsapp',to:WA_TO,type:'template',
     template:{name:WA_TEMPLATE,language:{code:WA_LANG},components:[{type:'body',
      parameters:[{type:'text',text:message},{type:'text',text:contact||'No email provided'}]}]}})
   })
   if(response.ok&&(await response.json()).messages?.[0]?.id)return reply(202)
  }catch{}
  console.warn('WhatsApp alert submission failed')
  return reply(502)
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 server().listen(Number(process.env.PORT||8080),'0.0.0.0')
}
