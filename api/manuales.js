import { readFile } from 'node:fs/promises'
import {createClient} from '@supabase/supabase-js'
const titulos = new Map([
  ['mentor','Mentor'],
  ['coordinador','Coordinador y operador'],
  ['familias','Familias y estudiantes'],
  ['microschools','Apertura y operación de Microschools'],
  ['embajadores','Embajadores y promotores'],
])
const env = process.env

async function stripe(path, fields, key) {
  const headers = {Authorization:'Bearer '+env.STRIPE_SECRET_KEY}
  if(key) headers['Idempotency-Key']=key
  const result = await fetch('https://api.stripe.com/v1/'+path,{
    headers, method:fields?'POST':'GET',body:fields?new URLSearchParams(fields):undefined
  })
  if (!result.ok) throw Error('stripe')
  return result.json()
}
export function paid(s, user, manual){
  return s?.mode==='payment' && s.status==='complete' && s.payment_status==='paid'
    && s.amount_total===3000 && s.currency==='eur' && s.metadata?.manual===manual
    && s.client_reference_id===user && s.metadata?.app==='trainup'
    && s.payment_intent?.status==='succeeded' && s.payment_intent.latest_charge?.amount_refunded===0
    && s.payment_intent.latest_charge.disputed===false
}
async function value(query){
  const {data,error}=await query
  if(error) throw error
  return data
}
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  const fail=(code,error)=>res.status(code).json({error})
  if(req.method!=='POST')return fail(405,'Método no admitido')
  const {action,manual,alumno}=req.body||{}
  if(!titulos.has(manual)||!['read','status','grant','revoke','download'].includes(action))return fail(400, action==='buy' ? 'Las descargas en PDF se gestionan exclusivamente mediante autorización de Administración.' : 'Petición inválida')
  const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1]
  if(!token)return fail(401,'Inicia sesión')
  try{
    if(action!=='read' && !env.SUPABASE_SERVICE_ROLE_KEY)return fail(409,'Descargas en preparación. Puedes seguir leyendo en pantalla.')
    const reading=action==='read'
    const db=createClient(env.SUPABASE_URL||env.VITE_SUPABASE_URL||'https://wzckqudnjjudndtchglm.supabase.co',
      reading?env.VITE_SUPABASE_ANON_KEY||req.headers['x-trainup-public-key']:env.SUPABASE_SERVICE_ROLE_KEY,
      {auth:{persistSession:false,autoRefreshToken:false},...(reading?{global:{headers:{Authorization:'Bearer '+token}}}:{})})
    const {data:{user},error}=await db.auth.getUser(token)
    if(error||!user)return fail(401,'Sesión caducada')
    const perfil=async id=>value(db.from('perfiles').select('rol,estado,debe_cambiar_password').eq('id',id).maybeSingle())
    const me=await perfil(user.id)
    if(me?.estado!=='aprobada'||me.debe_cambiar_password)return fail(403,'Acceso no disponible')
    const admin=alumno!==undefined
    if(admin && (me.rol!=='admin'||typeof alumno!=='string'||!['status','grant','revoke'].includes(action)))return fail(403,'Acceso restringido')
    if(action==='read'){
      const libros=JSON.parse(await readFile(new URL('../src/data/manuales2027.json',import.meta.url),'utf8'))
      return res.json({chapters:libros[manual]})
    }
    const uid=admin?alumno:user.id
    const pair={alumno:uid,manual}
    if(action==='grant'||action==='revoke'){
      if(!admin||me.rol!=='admin'||(await perfil(uid))?.estado!=='aprobada')return fail(403,'Revisa el perfil')
      await value(db.from('trainup_manual_grants').upsert({...pair,autorizado:action==='grant',responsable:user.id,actualizado:new Date().toISOString()}))
      return res.json({grant:action==='grant'})
    }
    const grant=(await value(db.from('trainup_manual_grants').select('autorizado').match(pair).maybeSingle()))?.autorizado===true
    if(admin)return res.json({grant})
    const file=manual+'.pdf'
    const bucket=db.storage.from('trainup-manuales')
    const ready=(await value(bucket.list('',{search:file}))).some(f=>f.name===file && f.metadata?.size>0 && f.metadata?.mimetype==='application/pdf')
    if(!ready)return fail(409,'Edición en revisión. Puedes seguir leyendo en pantalla.')
    let session
    if(!grant){
      const row=await value(db.from('trainup_manual_checkout').select('checkout').match(pair).maybeSingle())
      if(row)session=await stripe('checkout/sessions/'+encodeURIComponent(row.checkout)+'?expand[]=payment_intent.latest_charge')
    }
    const allowed=grant||paid(session,uid,manual)
    if(action==='download'){
      if(!allowed)return fail(403,'Descarga no autorizada')
      const pdf=await value(bucket.download(file))
      res.setHeader('Content-Type','application/pdf')
      res.setHeader('Content-Disposition','attachment; filename="Chanak-'+file+'"')
      return res.send(Buffer.from(await pdf.arrayBuffer()))
    }
    if(allowed)return res.json({allowed:true})
    if(session?.status==='complete')return fail(409,'Pago en revisión. Contacta con Administración antes de volver a pagar.')
    if(!env.STRIPE_SECRET_KEY||!env.TRAINUP_ORIGIN||env.TRAINUP_CHECKOUT!=='enabled')return fail(409,'Compra aún no disponible. Puedes solicitar autorización a Administración.')
    if(action==='status')return res.json({allowed:false})
    if(session?.status==='open'&&session.url)return res.json({url:session.url})
    const origin=new URL(env.TRAINUP_ORIGIN)
    if(origin.protocol!=='https:')throw Error('origin')
    const back=origin.origin+'/?manual='+manual
    const s=await stripe('checkout/sessions',{
      mode:'payment', client_reference_id:uid, 'metadata[app]':'trainup','metadata[manual]':manual,
      'payment_method_types[0]':'card','line_items[0][price_data][currency]':'eur',
      'line_items[0][price_data][unit_amount]':'3000','line_items[0][quantity]':'1',
      'line_items[0][price_data][product_data][name]':'Manual Chanak · '+titulos.get(manual),
      success_url:back,cancel_url:back
    },['trainup',uid,manual,session?.id||'first'].join('-'))
    if(!s.url)throw Error('checkout')
    await value(db.from('trainup_manual_checkout').upsert({...pair,checkout:s.id}))
    return res.json({url:s.url})
  }catch{return fail(503,'No se pudo verificar el acceso. Reintenta más tarde.')}
}