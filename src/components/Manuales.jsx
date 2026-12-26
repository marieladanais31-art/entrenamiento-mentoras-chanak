import {useEffect,useState} from 'react'
import {supabase, SUPABASE_ANON_KEY} from '../lib/supabase'

const nombres={
  mentor:'Tomo I · Mentor',
  coordinador:'Tomo II · Coordinador y operador',
  familias:'Tomo III · Familias y estudiantes',
  microschools:'Tomo IV · Apertura y operación de Microschools',
  embajadores:'Tomo V · Embajadores y promotores',
}
const opciones=Object.entries(nombres).map(([id,t])=><option key={id} value={id}>{t}</option>)
const DIAGRAMAS_MANUALES=[
  {src:'/diagramas/01_TRIANGULO_FAMILIA_ESCUELA_IGLESIA.svg',titulo:'Triángulo Familia base / Escuela / Iglesia',sub:'Identidad y origen del nombre Chanak (Proverbios 22:6).',roles:['mentor','coordinador','familias','microschools','embajadores']},
  {src:'/diagramas/02_DIVISION_ESPACIOS_MICROSCHOOL_COORDINADOR.svg',titulo:'División de espacios y normas de seguridad',sub:'Plano orientativo para sedes, Microschools y coordinación.',roles:['coordinador','microschools']},
  {src:'/diagramas/03_MAPA_MENTAL_60_20_20_Y_RETRATO.svg',titulo:'Mapa mental 60 / 20 / 20 y Retrato del Graduado',sub:'Core USA (60 %), Extensión Local (20 %) y Life Skills (20 %).',roles:['mentor','coordinador','familias','microschools','embajadores']},
  {src:'/diagramas/04_ELECCION_CURRICULO_FLEX_Y_UNIDADES_FISICAS.svg',titulo:'Elección curricular: Chanak Flex y unidades físicas',sub:'Chanak Flex como currículo principal (digital e imprimible) y recursos alternativos.',roles:['mentor','coordinador','familias','microschools','embajadores']},
]
const boton='rounded-xl bg-teal px-4 py-3 text-sm font-bold text-white disabled:opacity-50'
const campo='w-full rounded-xl border border-navy/25 bg-white p-3 text-navy'
async function pedir(action,manual,alumno){
  const {data:{session}}=await supabase.auth.getSession()
  if(!session)throw Error('Inicia sesión de nuevo')
  const r=await fetch('/api/manuales',{method:'POST',headers:{'X-TrainUp-Public-Key':SUPABASE_ANON_KEY,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},body:JSON.stringify({action,manual,alumno})})
  if(r.ok&&action==='download'&&r.headers.get('content-type')?.includes('application/pdf')){
    const url=URL.createObjectURL(await r.blob())
    const a=document.createElement('a')
    a.href=url
    a.download='Chanak-'+manual+'.pdf'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    return {allowed:true}
  }
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Descarga en preparación')
  const data=await r.json()
  if(!r.ok)throw Error(data.error||'No se pudo completar la operación')
  if(data.url)window.location.assign(data.url)
  return data
}
function Acceso({manual,alumno}){
  const [estado,set]=useState({busy:true})
  useEffect(()=>{
    let active=true
    pedir('status',manual,alumno).then(d=>{if(active)set(d)}).catch(e=>{if(active)set({error:e.message})})
    return ()=>{active=false}
  },[manual,alumno])
  async function run(action){
    set({busy:true})
    try{set(await pedir(action,manual,alumno))}catch(e){set({error:e.message})}
  }
  const action=alumno?(estado.grant?'revoke':'grant'):(estado.allowed?'download':'request')
  return <div aria-live="polite" className="space-y-2 text-sm">
    {estado.busy?<p>Comprobando acceso…</p>:estado.error?<><p>{estado.error}</p><button className="underline" onClick={()=>run('status')}>Actualizar</button></>:<>
    {alumno&&<p>{estado.grant?'Autorización activa':'Sin autorización administrativa'}.</p>}
    {action==='request' ? (
      <div className="space-y-2">
        <p className="text-xs text-white/85">Para descargar el PDF oficial de este manual, solicita autorización a Administración.</p>
        <a
          className={boton+' inline-block'}
          href={`mailto:info@chanakacademy.org?subject=${encodeURIComponent('Solicitud de acceso a PDF · Manual '+nombres[manual])}&body=${encodeURIComponent('Hola, solicito autorización de Administración para descargar el PDF oficial del manual: '+nombres[manual]+'.')}`}
        >
          Solicitar autorización a Administración
        </a>
      </div>
    ) : (
      <button className={boton} onClick={()=>run(action)}>{{grant:'Autorizar descarga',revoke:'Retirar autorización',download:'Descargar PDF'}[action]}</button>
    )}
    </>}
  </div>
}
export function PermisosManuales({perfiles}){
  const [id,select]=useState('')
  const [manual,elegir]=useState('mentor')
  return <details className="mb-4 rounded-2xl bg-white p-5 text-navy">
    <summary className="cursor-pointer font-bold">Administración · Autorizar descargas de manuales</summary>
    <div className="mt-4 space-y-3">
    <select aria-label="Persona" className={campo} value={id} onChange={e=>select(e.target.value)}><option value="">Elige una persona</option>
    {perfiles.map(p=><option key={p.id} value={p.id}>{p.nombre} · {p.id_interno||p.id.slice(0,8)}</option>)}</select>
    <select className={campo} aria-label="Manual" value={manual} onChange={e=>elegir(e.target.value)}>{opciones}</select>
    {id&&perfiles.some(p=>p.id===id)&&<Acceso key={id+manual} manual={manual} alumno={id}/>}
    </div></details>
}
export default function Manuales({roles=[],onVolver}){
  const requested=new URLSearchParams(location.search).get('manual')
  const [id,select]=useState(Object.hasOwn(nombres,requested)?requested:roles.some(r=>['coordinator','partner_director'].includes(r))?'coordinador':'mentor')
  const [n,go]=useState(0)
  const [q,search]=useState('')
  const [book,setBook]=useState(null)
  const [retry,again]=useState(0)
  useEffect(()=>{
    let active=true
    pedir('read',id).then(data=>{if(active)setBook({id,list:data.chapters})})
      .catch(e=>{if(active)setBook({id,error:e.message})})
    return ()=>{active=false}
  },[id,retry])
  if(book?.id!==id || book.error)return <section className="space-y-4 rounded-xl bg-white p-6">
    <button className="font-bold text-teal" onClick={onVolver}>← Mi formación</button>
    <p>{book?.id===id?book.error:'Abriendo manual…'}</p>
    {book?.error&&<button className={boton} onClick={()=>{setBook(null);again(retry+1)}}>Reintentar</button>}
  </section>
  const list=book.list
  const [title,body,screen]=list[n]
  function abrir(i){go(i);search('');document.getElementById('lectura')?.scrollIntoView()}
  return <div className="space-y-4 text-navy">
    <button className="font-bold text-teal" onClick={onVolver}>← Mi formación</button>
    <section className="rounded-2xl bg-navy p-6 text-white">
      <p className="text-xs font-bold tracking-widest">CHANAK  /  TRAINUP 2027</p>
      <h1 className="my-3 text-2xl font-bold">Manuales de procedimientos</h1>
      <select className={campo} value={id} aria-label="Manual" onChange={e=>{select(e.target.value);go(0);search('')}}>{opciones}</select>
      <p className="my-3 text-sm">Lectura incluida. La descarga en PDF requiere solicitud y autorización de Administración.</p>
      <Acceso key={id} manual={id}/>
    </section>
    <details className="rounded-xl bg-white p-4">
      <summary className="cursor-pointer font-bold">Esquemas y mapas visuales oficiales</summary>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {DIAGRAMAS_MANUALES.filter(d=>d.roles.includes(id)).map(d=>(
          <figure key={d.src} className="rounded-xl border border-navy/10 bg-cream/40 p-3">
            <a href={d.src} target="_blank" rel="noreferrer" className="block">
              <img src={d.src} alt={d.titulo} className="w-full rounded-lg bg-white" />
            </a>
            <figcaption className="mt-2 space-y-0.5 text-xs">
              <div className="font-bold text-navy">{d.titulo}</div>
              <div className="text-navy/65">{d.sub}</div>
              <a href={d.src} target="_blank" rel="noreferrer" className="inline-block font-semibold text-teal hover:underline">Abrir diagrama completo ↗</a>
            </figcaption>
          </figure>
        ))}
      </div>
    </details>
    <details className="rounded-xl bg-white p-4" ><summary className="cursor-pointer font-bold">Índice y búsqueda · {list.length} secciones</summary>
      <input className={campo+' my-3'} type="search" placeholder="Buscar en el manual" aria-label="Buscar en el manual" value={q} onChange={e=>search(e.target.value)}/>
      <div className="max-h-64 overflow-auto">{list.map(([t,b],i)=>[t,...b].join(' ').toLowerCase().includes(q.toLowerCase())&&<button key={i} className="block p-2 text-left text-sm text-teal" onClick={e=>{e.currentTarget.closest('details').open=false;abrir(i)}}>{i+1}. {t}</button>)}</div>
    </details>
    <article id="lectura" className="scroll-mt-24 space-y-4 rounded-2xl bg-white p-6 leading-7">
      <p className="text-xs font-bold uppercase tracking-widest text-teal">{nombres[id]} · {n+1} / {list.length}</p>
      <h2 className="text-2xl font-bold">{title}</h2>
      {screen!=null&&<details className="rounded-lg border border-teal/20 p-2" key={screen}><summary className="cursor-zoom-in text-sm font-bold text-teal"><img className="my-3 w-full" src={`/tutoriales/${screen}.jpg`} alt={title}/>Ampliar captura</summary><div className="overflow-auto"><img className="max-w-none" width={1500} alt={title} src={`/tutoriales/${screen}.jpg`}/></div></details>}
      {body.map((p,i)=><p key={i} className={p.length<60?'font-semibold text-teal':'break-words'}>{p}</p>)}
      <div className="flex justify-between"><button disabled={!n} onClick={()=>abrir(n-1)} className={boton}>Anterior</button><button disabled={n===list.length-1} onClick={()=>abrir(n+1)} className={boton}>Siguiente</button></div>
    </article>
  </div>
}