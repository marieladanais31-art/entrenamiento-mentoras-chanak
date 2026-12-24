import { desgloseRealista } from '../tiempos'
export { PALABRAS_POR_MINUTO } from '../tiempos'
import { BLOQUES_1_2 } from './bloques1y2'
import { BLOQUES_3_4 } from './bloques3y4'
import { BLOQUES_5_6 } from './bloques5y6'
import { BLOQUES_7_8 } from './bloques7y8'
import { BLOQUE_9 } from './bloque9'
import { BLOQUE_10 } from './bloque10'
import { LECTURAS_B10 } from '../lecturas/B10'
import { LECTURAS_B9 } from '../lecturas/B9'
import { LECTURAS_B1 } from '../lecturas/B1'
import { LECTURAS_B2 } from '../lecturas/B2'
import { LECTURAS_B3 } from '../lecturas/B3'
import { LECTURAS_B4 } from '../lecturas/B4'
import { LECTURAS_B5 } from '../lecturas/B5'
import { LECTURAS_B6 } from '../lecturas/B6'
import { LECTURAS_B7 } from '../lecturas/B7'
import { LECTURAS_B8 } from '../lecturas/B8'
import { QUIZ_EXTRA } from '../lecturas/quiz_extra'

// Contenido pedagógico de los 28 módulos (training-2026-2027), indexado por id ('T1.1'…).
// Base: { resumen, objetivos[], lecciones[], practica, quiz[], evidencia }
// Lecturas ampliadas (src/data/lecturas): sustituyen `lecciones` y añaden `desglose` y `guia`.
const BASE = { ...BLOQUES_1_2, ...BLOQUES_3_4, ...BLOQUES_5_6, ...BLOQUES_7_8, ...BLOQUE_9, ...BLOQUE_10 }
const LECTURAS = {
  ...LECTURAS_B1, ...LECTURAS_B2, ...LECTURAS_B3, ...LECTURAS_B4,
  ...LECTURAS_B5, ...LECTURAS_B6, ...LECTURAS_B7, ...LECTURAS_B8, ...LECTURAS_B9, ...LECTURAS_B10,
}

export function palabrasLectura(lecciones = []) {
  return lecciones.flatMap((l) => l.guion || []).join(' ').split(/\s+/).filter(Boolean).length
}

// El tiempo de práctica responde a tareas; nunca rellena una meta fija de horas.
function normalizarDesglose(id, d) {
  return desgloseRealista(id, d?.documentos || [])
}

// Casos de práctica sin alterar las claves de evaluación ni los identificadores de los módulos.
const CASOS_2027 = {
  "T2.4": [
    "Abrir una microschool en Estados Unidos",
    "Una iglesia de Arizona reúne a seis familias y dispone de dos aulas. Antes de ofrecer plazas, identifica al operador, las edades, los grados, la jornada prevista y quién acompañará a los estudiantes. Pregunta si buscan una alianza institucional o si cada familia necesita orientación individual. Deriva la alianza al responsable de instituciones.",
    "Prepara tres escenarios de presupuesto con plazas confirmadas, posibles y disponibles. Separa adecuación del local y formación inicial de alquiler, personal, seguros, materiales y tecnología. Calcula el coste mensual por estudiante con las plazas confirmadas. Comprueba la viabilidad sin contar con fondos ESA pendientes.",
    "Antes de anunciar la apertura, documenta las comprobaciones locales, la revisión de Chanak Central y las condiciones del acuerdo. No prometas financiación ni acreditación automática de la sede. El itinerario de España se consulta por separado.",
    "Práctica. Entrega una ficha con estado, ciudad, responsable, familias interesadas, presupuesto, permisos por consultar y siguiente reunión. Redacta en inglés una respuesta que invite a conocer el proyecto sin prometer admisión."
  ],
  "T3.1": [
    "Del PACE a la nota",
    "Para un PACE terminado, prepara una copia legible de la evaluación y comprueba estudiante, curso escolar, trimestre, asignatura, número de PACE y puntuación. En el panel familiar busca Evaluaciones y Evidencias y selecciona Core USA cuando corresponda. Adjunta el archivo admitido y verifica el envío.",
    "Ejercicio. El examen muestra 86 y la familia anotó 96. Solicita corrección indicando dónde está la diferencia. Revisa el reenvío en el mismo expediente. Antes de aprobar, busca si ya hay una nota para ese PACE en el período. Si existe, deriva la discrepancia. Evita crear una segunda nota manual."
  ],
  "T5.1": [
    "Qué revisar en cada plataforma",
    "En Flex revisa el objetivo y la práctica. En el SIS comprueba el PEI, las asignaturas y el registro académico. En Dual Diploma contrasta el expediente de origen con el plan aprobado. Una actividad completada en una aplicación no basta para certificar que la nota llegó al expediente."
  ],
  "T5.2": [
    "Seguimiento de Extensión Local y Life Skills",
    "Comprueba en el PEI qué componentes corresponden al programa. En Extensión Local identifica la guía territorial, el período y la rúbrica de la actividad. En Life Skills, Character & Leadership revisa la tarea y su evidencia. No apliques la rúbrica de una aplicación a la otra. Si falta un registro, conserva la referencia de la entrega y consulta a coordinación antes de introducir una nota."
  ],
  "T5.3": [
    "Cómo pedir una corrección",
    "Ejemplo para una familia. «Gracias por enviar la evaluación. Falta la página donde aparece la puntuación final. ¿Podéis adjuntarla en la misma entrega y avisarme cuando esté lista? Revisaré el expediente antes de cerrar el trimestre». Documenta el acuerdo y la fecha de seguimiento."
  ],
  "T8.1": [
    "Supervisión del cierre",
    "Selecciona un expediente de práctica y sigue una calificación desde la evidencia hasta el boletín. Comprueba que coinciden asignatura, período y valor. Registra la incidencia, el responsable y la fecha de revisión si algún dato difiere."
  ],
  "T8.2": [
    "De solicitud a activación",
    "Localiza el folio, revisa modalidad, documentación y estado del pago o financiación. Devuelve los requisitos incompletos con una indicación concreta. Con la solicitud validada y el permiso adecuado, confirma estudiante, programa, fecha y mentor antes de activar. Verifica después qué ve la familia y si el mentor recibe al estudiante."
  ],
  "T8.3": [
    "Control del boletín",
    "Revisa las evidencias pendientes, las notas duplicadas y los períodos sin cerrar. Genera un borrador con el perfil autorizado. Contrasta cada materia con el registro del SIS y revisa los comentarios. Solo después de la autorización correspondiente comprueba la vista familiar. El boletín resume el período. El transcript reúne el historial académico oficial y sigue su propio proceso de emisión."
  ],
  "T8.4": [
    "Proyecto de coordinación en entorno de práctica",
    "Simula una matrícula incompleta, su devolución y la posterior activación. Asigna un mentor, revisa una evidencia corregida y contrasta una calificación con el borrador del boletín. Entrega una bitácora sin datos personales que identifique quién hizo cada acción, qué cambió y qué quedó pendiente."
  ]
}

const viabilidad = {
  resumen: 'Estima el coste por estudiante y comprueba si la sede puede sostenerse con las familias confirmadas.',
  objetivos: ['Separar inversión, gastos fijos y gastos por alumno.', 'Comparar dos escenarios de matrícula y comunicar sus límites.'],
  lecciones: [
    {titulo:'Qué se paga y cuándo',guion:[
      'Registra la adecuación inicial por separado. Anota alquiler, seguros y personal mensuales aunque cambie la matrícula. Calcula por estudiante las licencias, materiales y apoyos necesarios. Usa precios documentados en la misma moneda.',
      'Empieza por Chanak Flex LMS. Valora conectividad, equipos e impresión local. Si el PEI contempla otra editorial, añade cuadernillos, guías, distribución y envío. Un recurso digital puede reducir el transporte, pero la impresión también tiene un coste.'
    ]},
    {titulo:'Qué ocurre si llegan menos familias',guion:[
      'Caso de práctica en dólares. Inversión inicial de 2.400 distribuida en 12 meses, gastos fijos de 1.600 y 40 por estudiante. Con diez estudiantes el coste mensual unitario es (1.600 + 200) / 10 + 40 = 220. Con seis, asciende a 340.',
      'Documenta la diferencia y las opciones de ajuste. Remite el análisis a Dirección antes de ofrecer cuotas o descuentos. Confirma la elegibilidad de cualquier ayuda por separado.'
    ]}
  ],
  practica:{situacion:'Una iglesia tiene diez familias interesadas y seis confirmadas. Prepara ambos escenarios con el simulador.',preguntas:['¿Qué cifra usarías para comprometer el alquiler?','¿Qué gastos seguirían si una familia se retira?'],criterio:'El cálculo distingue costes fijos y variables y justifica la decisión con plazas confirmadas.'},
  evidencia:'Entrega ambos cálculos, las fuentes de los costes y una recomendación a Dirección sin datos personales.',
  quiz:[
    {p:'¿Qué cantidad debe usarse para planificar con prudencia?',opciones:['Todos los interesados','Las plazas confirmadas','La capacidad máxima'],correcta:1,explica:'Los interesados pueden no matricularse.'},
    {p:'¿Qué coste suele variar por alumno?',opciones:['Material individual','Alquiler mensual fijo','Adecuación inicial'],correcta:0,explica:'Cada estudiante necesita materiales según su plan.'},
    {p:'¿Cuánto suman los gastos fijos y el prorrateo en el ejemplo?',opciones:['1.600','2.400','1.800'],correcta:2,explica:'Se suman 200 mensuales a los 1.600 fijos.'},
    {p:'Con seis estudiantes, ¿qué coste unitario resulta?',opciones:['220','340','300'],correcta:1,explica:'A los 300 de gastos repartidos se añaden 40 individuales.'},
    {p:'¿Quién revisa una propuesta de descuento antes de ofrecerla?',opciones:['Dirección','El estudiante','El proveedor de materiales'],correcta:0,explica:'El ejercicio no autoriza a cambiar tarifas.'}
  ]
}

export const CONTENIDO = Object.fromEntries(
  Object.entries(BASE).map(([id, base]) => {
    if(id==='T10.6') return [id,viabilidad]
    const l = LECTURAS[id]
    const quiz = [...(base.quiz || []), ...(QUIZ_EXTRA[id] || [])]
    if (!l) return [id, { ...base, quiz }]
    return [id, { ...base, quiz, lecciones: CASOS_2027[id] ? [...l.lecciones, { titulo: CASOS_2027[id][0], guion: CASOS_2027[id].slice(1) }] : l.lecciones, guia: l.guia || null, desglose: normalizarDesglose(id, l.desglose, l.lecciones) }]
  })
)

// El contenido 2026–2027 está redactado en español. En inglés se muestra el
// español con el aviso `sinTraducir` (la interfaz sí está traducida).
export function getContenido(moduloId, idioma = 'es') {
  const es = CONTENIDO[moduloId] || null
  if (idioma !== 'en' || !es) return es
  return { ...es, sinTraducir: true }
}
