import {test} from 'node:test'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
import {once} from 'node:events'
const env={WA_PHONE_ID:'1234',WA_TOKEN:'mock',WA_TO:'15550100000',WA_LANG:'en_US',WA_TEMPLATE:'portfolio_query',GRAPH_VERSION:'v23.0'}
const origin='https://namanlahariya.in'
const event=()=>({id:crypto.randomUUID(),message:'Can we collaborate?',contact:'',consent:true})
async function run(t,settings,send,clock){
 const app=server(settings,send,clock).listen(0,'127.0.0.1')
 await once(app,'listening')
 t.after(()=>app.close())
 return async(data,source=origin)=>(await fetch('http://127.0.0.1:'+app.address().port+'/query',{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify(data)})).status
}
test('only confirmed messages reach the fixed owner recipient',async t=>{
 let requests=[],time=0
 const post=await run(t,env,async(url,opts)=>{
  requests.push(JSON.parse(opts.body))
  return Response.json({messages:[{id:'test'}]})
 },()=>time)
 const e=event()
 assert.equal(await post(e,'https://example.org'),403)
 assert.equal(await post({...e,to:'other'}),400)
 assert.equal(await post({...e,question:'private'}),400)
 assert.equal(await post({...e,topic:'arbitrary'}),400)
 assert.equal(await post({...e,consent:false}),400)
 assert.equal(await post({...e,contact:'abc'}),400)
 assert.equal(await post({...e,message:'  '}),400)
 assert.equal(await post({...e,message:'x'.repeat(401)}),400)
 assert.equal(await post(e),202)
 assert.equal(await post(e),409)
 assert.equal(requests.length,1)
 assert.equal(requests[0].to,env.WA_TO)
 assert.deepEqual(requests[0].template.components[0].parameters,[{type:'text',text:'Can we collaborate?'},{type:'text',text:'No email provided'}])
 for(let i=0;i<5;i++)assert.equal(await post(event()),202)
 assert.equal(await post(event()),429)
 time+=61000
 assert.equal(await post(event()),202)
})
test('no credentials means no submission',async t=>{
 const post=await run(t,{},()=>assert.fail())
 assert.equal(await post(event()),503)
})
test('provider rejection is not success',async t=>{
 const post=await run(t,env,async()=>new Response(null,{status:400}))
 assert.equal(await post(event()),502)
})
test('portfolio can check readiness without transmitting an inquiry',async t=>{
 const app=server({}).listen(0,'127.0.0.1')
 await once(app,'listening')
 t.after(()=>app.close())
 const res=await fetch('http://127.0.0.1:'+app.address().port+'/ready',{headers:{Origin:origin}})
 assert.equal(res.headers.get('access-control-allow-origin'),origin)
 assert.equal(res.status,503)
})
test('confirmed message and reply email map to separate parameters',async t=>{
 let params
 const post=await run(t,env,async(url,opts)=>{
  params=JSON.parse(opts.body).template.components[0].parameters
  return Response.json({messages:[{id:'mock'}]})
 })
 assert.equal(await post({...event(),message:'Hello\nNaman',contact:'test@example.com'}),202)
 assert.deepEqual(params.map(p=>p.text),['Hello Naman','test@example.com'])
})
