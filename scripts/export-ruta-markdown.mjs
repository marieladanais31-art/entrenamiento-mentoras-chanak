// Exporta TODO el contenido de las rutas de 180 h (Nivel 1) y 300 h (Nivel 2) a Markdown.
// Las claves de evaluación (opción correcta + explicación) van SOLO al archivo restringido.
// Uso: node scripts/export-ruta-markdown.mjs <carpeta_salida>
import fs from 'node:fs'
import path from 'node:path'
import { BLOQUES } from '../src/data/curriculum.js'
import { CONTENIDO } from '../src/data/contenido/index.js'
import { VIDEOS } from '../src/data/videos.js'

const out = process.argv[2]
if (!out) { console.error('Falta carpeta de salida'); process.exit(1) }
const pub = path.join(out, 'RUTAS_PUBLICAS'), restr = path.join(out, '23_DOCUMENTACION_TECNICA_RESTRINGIDA')
fs.mkdirSync(pub, { recursive: true }); fs.mkdirSync(restr, { recursive: true })

const videosDe = (id) => (VIDEOS || []).filter((v) => v.modulo === id || v.moduloId === id || (v.modulos || []).includes(id))
const L = (a = []) => a.map((x) => `- ${x}`).join('\n')

function modulo(m, conClaves) {
  const c = CONTENIDO[m.id] || {}
  let s = `\n### ${m.id} · ${m.titulo}\n\n- Horas: ${m.horas ?? ''} · Modalidad: ${m.modalidad ?? ''} · Evaluación: ${m.evaluacion ?? ''}\n`
  const vids = videosDe(m.id)
  if (m.video) s += `- Vídeo: ${typeof m.video === 'string' ? m.video : JSON.stringify(m.video)}\n`
  vids.forEach((v) => { s += `- Vídeo ${v.id || ''}: ${v.titulo || ''} ${v.videoUrl || v.url || ''}\n` })
  if (c.resumen) s += `\n**Resumen.** ${c.resumen}\n`
  if (c.objetivos?.length) s += `\n**Objetivos**\n${L(c.objetivos)}\n`
  ;(c.lecciones || []).forEach((l) => { s += `\n#### Lección: ${l.titulo}\n\n${(l.guion || []).join('\n\n')}\n` })
  if (c.practica) s += `\n**Práctica.** ${c.practica.situacion || ''}\n${L(c.practica.preguntas || [])}\n${c.practica.criterio ? `\nCriterio: ${c.practica.criterio}\n` : ''}`
  if (c.quiz?.length) {
    s += `\n**Examen (${c.quiz.length} preguntas)**\n`
    c.quiz.forEach((q, i) => {
      s += `\n${i + 1}. ${q.p}\n` + (q.opciones || []).map((o, j) => `   - ${String.fromCharCode(97 + j)}) ${o}`).join('\n') + '\n'
      if (conClaves) s += `   - CLAVE: ${typeof q.correcta === 'number' ? String.fromCharCode(97 + q.correcta) : q.correcta} · ${q.explica || ''}\n`
    })
  }
  if (c.evidencia) s += `\n**Evidencia requerida.** ${typeof c.evidencia === 'string' ? c.evidencia : JSON.stringify(c.evidencia)}\n`
  return s
}

for (const [nombre, niveles, file] of [['Ruta de 180 h — Chanak Certified Mentor (Nivel 1)', [1], 'RUTA_180H'], ['Ruta de 300 h — Chanak Certified Coordinator (Niveles 1 + 2)', [1, 2], 'RUTA_300H']]) {
  const bl = BLOQUES.filter((b) => niveles.includes(b.nivel))
  for (const conClaves of [false, true]) {
    let md = `# ${nombre}${conClaves ? ' — CLAVES DE EVALUACIÓN (RESTRINGIDO)' : ''}\n\nExportado de chanak-trainup (training-2026-2027). ${conClaves ? 'Uso exclusivo de coordinación y dirección; no distribuir a mentores ni familias.' : 'Sin claves de evaluación.'}\n`
    for (const b of bl) { md += `\n## Bloque ${b.numero} · ${b.titulo} (${b.horas ?? ''} h)\n`; for (const m of b.modulos) md += modulo(m, conClaves) }
    fs.writeFileSync(path.join(conClaves ? restr : pub, `${file}${conClaves ? '_CON_CLAVES' : ''}.md`), md)
  }
}
console.log('OK', fs.readdirSync(pub), fs.readdirSync(restr))
