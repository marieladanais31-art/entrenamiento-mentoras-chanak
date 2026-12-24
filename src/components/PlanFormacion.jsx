import {useState} from 'react'
import {PLAN_FORMACION} from '../data/planFormacion'
import actividades from '../data/practicas2027.json'

export default function PlanFormacion(){
  const [nivel,elegir]=useState('mentor')
  const [filtro,buscar]=useState('')
  const areas=PLAN_FORMACION[nivel]
  const tareas=actividades.filter(a=>areas.some(b=>a[0]===b.id))
  const csv=['Actividad,Area,Tarea,Horas_previstas,Fecha,Minutos_reales,Referencia,Supervisor,Revision,Estado',...tareas.map(([id,h,t,,,,,code])=>[code,id,t,h,'','','','','','Programada'].map(v=>JSON.stringify(String(v))).join(','))].join('\r\n')
  return <section className="my-4 space-y-4 rounded-2xl bg-white p-4 text-navy shadow-sm">
    <h2 className="text-xl font-bold">Prácticas y horas</h2>
    <div className="grid gap-2 sm:grid-cols-2">{['mentor','coordinador'].map(r=><button type="button" key={r} aria-pressed={nivel===r} className={'rounded-xl p-3 font-bold '+(nivel===r?'bg-navy text-white':'bg-cream text-navy')} onClick={()=>{elegir(r);buscar('')}}>{r==='mentor'?'Mentor · 180 h':'Coordinador · 300 h'}</button>)}</div>
    <p className="text-sm">{nivel==='mentor'?'26 actividades de formación y práctica. El tronco común se verifica con los controles de comprensión.':'180 h de mentoría + 120 h adicionales en 20 actividades. Consulta la base en Mentor y evita duplicar horas.'}</p>
    <p className="text-sm">Registra solo los minutos trabajados. La previsión orienta el calendario. Dirección valida las horas, la práctica supervisada y la evaluación antes de certificar.</p>
    <a className="block font-bold text-teal underline" href={'data:text/csv;charset=utf-8,%EF%BB%BF'+encodeURIComponent(csv)} download={'Bitacora_'+nivel+'_2027.csv'}>Descargar bitácora de {nivel==='mentor'?'mentor':'especialización'}</a>
    <input type="search" aria-label="Buscar actividad" value={filtro} onChange={e=>buscar(e.target.value)} className="w-full rounded-xl border p-3" placeholder="Buscar por tarea, caso o código" />
    {areas.map((a,i)=>{
      const rows=tareas.filter(x=>x[0]===a.id&&x.join(' ').toLowerCase().includes(filtro.trim().toLowerCase()))
      if(!rows.length)return null
      return <details key={a.id} open={i===0||!!filtro} className="rounded-xl bg-cream p-3">
        <summary className="cursor-pointer font-bold">{a.id} · {a.titulo} · {a.horas} h</summary>
        {rows.map(([,h,t,c,p,e,r,id])=><article key={id} className="mt-3 space-y-2 rounded-xl bg-white p-4 text-sm leading-6">
          <h3 className="text-base font-bold text-teal">{id} · {t}</h3>
          <p>{h.replace('.',',')} h previstas</p><p>{c}</p><p>{p}</p>
          <p><b>Evidencia · </b>{e}</p><p><b>Criterio · </b>{r}</p>
        </article>)}
      </details>
    })}
    {!tareas.some(x=>x.join(' ').toLowerCase().includes(filtro.trim().toLowerCase()))&&<p>No hay resultados en esta ruta.</p>}
  </section>
}