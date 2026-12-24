process.env.SUPABASE_SERVICE_ROLE_KEY='mock-only'
process.env.VITE_SUPABASE_ANON_KEY='mock-only'
// node --experimental-test-module-mocks --test scripts/test-manuales.mjs
import {mock,test} from 'node:test'
import assert from 'node:assert/strict'
let uid='demo',grant=false,checkout=null
const db={
  auth:{getUser:async()=>({data:{user:{id:uid}}})},
  storage:{from:()=>({list:async()=>({data:[{name:'mentor.pdf',metadata:{size:50,mimetype:'application/pdf'}}]}),download:async()=>({data:new Blob(['demo'])})})},
  from(table){
    return {
      select(){return this},eq(){return this},match(){return this},
      async maybeSingle(){return {data:table==='perfiles'?{estado:'aprobada',rol:uid==='admin'?'admin':'alumno'}:table.endsWith('grants')?{autorizado:grant}:checkout}},
      async upsert(row){if(table.endsWith('grants'))grant=row.autorizado;else checkout=row;return {data:null}}
    }
  }
}
mock.module('@supabase/supabase-js',{namedExports:{createClient:()=>db}})
const {default:handler,paid}=await import('../api/manuales.js')
async function call(action,options={},token=true){
  const res={setHeader(){},status(code){this.code=code;return this},json(val){this.val=val},send(buf){this.buf=buf}}
  await handler({body:{manual:'mentor',action,...options},method:'POST',headers:{authorization:token?'Bearer demo':null}},res)
  return res
}
test('Autorización individual y lectura',async()=>{
  assert.equal((await call('read',{},false)).code,401)
  assert.ok((await call('read')).val.chapters.length>=78)
  assert.equal((await call('read',{manual:'../x'})).code,400)
  assert.equal((await call('download')).code,403)
  assert.equal((await call('grant',{alumno:'demo'})).code,403)
  uid='admin'
  assert.equal((await call('grant',{alumno:'demo'})).val.grant,true)
  uid='demo'
  assert.equal((await call('download')).buf.toString(),'demo')
  uid='admin'
  assert.equal((await call('revoke',{alumno:'demo'})).val.grant,false)
  uid='demo'
  assert.equal((await call('download')).code,403)
})
test('Importe, usuario, pago y libro deben coincidir',async()=>{
  const s={mode:'payment',status:'complete',payment_status:'paid',amount_total:3000,currency:'eur',metadata:{manual:'mentor',app:'trainup'},client_reference_id:'demo',payment_intent:{status:'succeeded',latest_charge:{amount_refunded:0,disputed:false}}}
  assert.equal(paid(s,'demo','mentor'),true)
  assert.equal(paid(s,'demo','familias'),false)
  assert.equal(paid(s,'otra','mentor'),false)
  for(const x of [{amount_total:30},{currency:'usd'},{payment_status:'unpaid'},{status:'open'}])assert.equal(paid({...s,...x},'demo','mentor'),false)
  s.payment_intent.latest_charge.amount_refunded=3000
  assert.equal(paid(s,'demo','mentor'),false)
})
