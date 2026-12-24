import {useState} from 'react'

export default function ComparativaCurriculos({onVolver}) {
  const [values,set]=useState({})
  const fields=['Estudiantes confirmados','Costes fijos mensuales','Coste mensual por estudiante','Inversión inicial','Meses para recuperar la inversión']
  const [students,fixed,variable,initial,months]=fields.map((_,i)=>Number(values[i]))
  const ready=fields.every((_,i)=>values[i]!=='' && Number.isFinite(Number(values[i])) && Number(values[i])>=0) && Number.isInteger(students) && students>0 && months>0 && Number.isInteger(months)
  return <section className="space-y-4 rounded-2xl bg-white p-6 text-navy">
    <button className="text-teal" onClick={onVolver}>← Volver a la práctica</button>
    <h1 className="text-xl font-bold">Presupuesto de una microschool</h1>
    <p>Usa una misma moneda y presupuestos vigentes. Incluye personal y local en los costes fijos. En los variables incluye los materiales del PEI, la impresión de Flex o, cuando corresponda, cuadernillos y envíos.</p>
    {fields.map((f,i)=><label key={f} className="block">{f}<input className="block w-full rounded border p-2" type="number" min={i===0||i===4?1:0} step={i===0||i===4?1:'0.01'} value={values[i]??''} onChange={e=>set({...values,[i]:e.target.value})}/></label>)}
    <output className="block rounded-xl bg-cream p-4 font-bold">{ready?'Coste mensual por estudiante con inversión prorrateada · '+((fixed+initial/months)/students+variable).toFixed(2):'Introduce todos los importes, incluso los que sean cero.'}</output>
    <p>Contrasta el resultado con una matrícula menor. Este ejercicio no fija las tarifas de Chanak ni presupone ayudas ESA.</p>
  </section>
}