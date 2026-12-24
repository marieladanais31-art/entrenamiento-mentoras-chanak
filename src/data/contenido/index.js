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

// Lecciones orientadas a las decisiones de cada función. Se mantienen los ID de progreso.
const TALLERES = {
 'T2.1': [
   'Orientar a una familia que aprende desde casa',
   'En Off-Campus, el estudiante sigue el programa escolar K–12 de Chanak desde casa. En Homeschool Guiado la familia organiza la jornada y cuenta con seguimiento del mentor. En Full Enrollment la escuela dirige una programación más estructurada con encuentros en vivo y acompañamiento semanal. Pregunta quién acompañará el estudio cada día y qué horario puede sostener la familia.',
   'Comienza con el diagnóstico. Revisa el nivel por asignatura y acuerda el PEI antes de comprar materiales. Chanak Flex LMS ofrece unidades digitales e imprimibles en A4. El trabajo en papel se combina con la evaluación oficial supervisada en pantalla. El PEI indica si corresponde usar otra editorial.',
   'Una familia pregunta por las tarifas y el expediente. Abre la tarifa oficial de su país para el período solicitado y distingue matrícula, mensualidades y materiales. Chanak mantiene el expediente. La familia conserva las evidencias y comunica las dificultades.',
   'Redacta una recomendación para una familia que necesita materiales impresos y seguimiento semanal.'
 ],
 'T2.4': [
   'Distinguir orientación familiar y apertura de una sede',
   'Una familia que pide información individual necesita orientación sobre sus opciones. Si una iglesia, un colegio o varias familias quieren organizar una sede, deriva la consulta al responsable de alianzas. El embajador de familias registra el interés y el permiso para contactar. No negocia contratos con colegios.',
   'Microschool es una vía de colaboración institucional. La entidad local autorizada organiza el espacio, equipo y operación. Dirección de Chanak revisa el alcance académico y aprueba por escrito las condiciones de cada alianza. El reconocimiento de la escuela no otorga por sí solo autorización al local.',
   'En Estados Unidos, identifica el estado, el servicio y el mecanismo de pago antes de hablar de fondos ESA. En España, deriva la revisión territorial a la persona responsable de centros. Mantén separados los expedientes de cada país.',
   'Recibe una petición de una iglesia y otra de una familia. Escribe dos respuestas con el siguiente paso de cada una.'
 ],
 'T5.1': [
   'Encontrar una entrega y comprobar su registro',
   'El portal orienta el trabajo diario. El LMS muestra la actividad, los intentos y la devolución. El SIS mantiene el expediente académico. Usa solo cuentas de demostración para practicar y comprueba el rol antes de entrar.',
   'Localiza el PEI, identifica la asignatura y abre la unidad. Contrasta el resultado de la actividad con el período del SIS. En Dual Diploma revisa también el plan de ruta y separa los estudios del colegio de origen de los cursos asignados por Chanak.',
   'Si una entrega aparece en el campus pero falta en el expediente, comprueba el estudiante, la fecha y el curso. Registra el identificador de la actividad y deriva la discrepancia. Evita volver a introducir la nota mientras se verifica.',
   'Explica cómo localizarías una entrega visible en el LMS que aún no figura en el SIS.'
 ],
 'T5.2': [
   'Registrar una intervención que pueda revisarse',
   'Una buena nota de seguimiento permite que otro mentor retome el caso. Incluye fecha, meta, hecho observado, acuerdo y próxima revisión. Registra la intervención durante la misma semana. Si haces una corrección posterior, conserva la fecha real del hecho y añade una aclaración.',
   'Ejemplo. El 3 de octubre se cumplieron dos de cinco metas. El estudiante acordó practicar treinta minutos al día y revisar los resultados el viernes. En la siguiente sesión compara lo acordado con las evidencias disponibles.',
   'Resume para coordinación los casos en alerta, apoyos ofrecidos, incidencias y necesidades. Usa identificadores institucionales y limita cada informe a quien debe intervenir.',
   'Convierte «no se esfuerza» en una observación verificable y un acuerdo con fecha.'
 ],
 'T5.3': [
   'Responder a una familia y saber cuándo derivar',
   'Empieza por el hecho y explica qué necesita hacer la familia. Usa el canal asignado. Si no responde, registra los intentos y deriva el seguimiento a coordinación. No compartas datos del estudiante en grupos o canales abiertos.',
   'Cuando pregunten por la validez de un documento, cita la información institucional aprobada. Las equivalencias y el reconocimiento en cada destino requieren revisión por la autoridad competente.',
   'Si un menor comunica una situación de riesgo, escucha sin interrogar, preserva sus palabras y avisa inmediatamente al responsable de protección por el canal reservado. No esperes a la reunión semanal.',
   'Redacta una devolución académica y explica qué cambiaría ante una alerta de protección.'
 ],
 'T8.2': [
   'Coordinar una sede con Chanak Central',
   'Antes de dar de alta a estudiantes, verifica la autorización escrita para esa sede, los acuerdos de servicio y la habilitación del equipo. Una sede nueva requiere su propia revisión aunque la entidad ya colabore en otra ciudad.',
   'El operador local organiza personal, instalaciones y documentación local. La coordinación revisa los expedientes del ámbito asignado y comprueba que cada mentor tenga formación y certificación vigentes. Central determina los permisos y las condiciones contractuales.',
   'Ejemplo. Una sede propone abrir otro local el lunes. Solicita el expediente de esa ubicación, identifica los pasos pendientes y remite la propuesta. Evita asignar estudiantes allí hasta recibir la autorización correspondiente.',
   'Crea una lista de activación que muestre qué debe resolver la sede, qué revisa coordinación y qué autoriza Central.'
 ],
 'T8.3': [
   'Decidir si una evidencia puede cerrar el período',
   'Verifica el ámbito asignado, el identificador del estudiante, la materia, la fecha real, la autoría y el criterio de evaluación. Si falta acceso, solicita ayuda. No amplíes tus permisos. Ante una posible alteración conserva el original, documenta el hecho y avisa a Central.',
   'Autoriza únicamente cuando la evidencia respalde el resultado. Si falta una página, pide esa página. Si hay una situación de protección de menores, avisa de inmediato al responsable de protección (DSL) por el canal reservado.',
   'En las comunicaciones usa el alcance institucional K–12 de la declaración vigente de MSA-CESS. No extiendas la acreditación a sedes ni prometas beneficios universitarios. Para documentar una alianza, comprueba su alcance firmado.',
   'Contrasta una evidencia con el registro del SIS y el boletín. Justifica qué aprobarías y qué devolverías.'
 ],
 'T10.4': [
   'Comprobar el alta sin duplicar expedientes',
   'Una incorporación directa comienza por el folio. Una incorporación por convenio exige comprobar también la sede, el responsable y el acuerdo vigente. Un campo de procedencia no determina por sí solo las condiciones de una alianza.',
   'Después del alta comprueba que la sincronización vinculó al estudiante con la familia y el equipo adecuados. Revisa el PEI o plan de ruta, las materias y los permisos. Usa el ID del estudiante y describe los hechos, por ejemplo, faltan las entregas 3 y 4 de las dos últimas semanas.',
   'Si falla un vínculo, registra el evento y remítelo a Central sin crear una segunda cuenta. Para asumir una tarea nueva, observa una demostración, ensaya con datos ficticios y valida el resultado con la persona responsable.',
   'Compara un alta directa con una alta por convenio y documenta un problema de asignación.'
 ]
}
function taller(id,quiz){
  const [titulo,uno,dos,tres,caso]=TALLERES[id]
  const extra=CASOS_2027[id]
  const lecciones=[{titulo,guion:[uno,dos,tres]}]
  if(extra&&id!=='T5.1')lecciones.push({titulo:extra[0],guion:extra.slice(1)})
  if(id==='T2.1')quiz[2]={p:'¿Qué tarifa se comunica a una familia?',opciones:['La del país y período correspondientes','La de otra sede','Una estimación sin verificar'],correcta:0,explica:'Verifica el programa, el país y el período antes de citar un precio.'}
  if(id==='T2.4')quiz[0]={p:'Una iglesia desea abrir una sede. ¿A quién se deriva?',opciones:['A otra familia','Al responsable de alianzas','A un alumno'],correcta:1,explica:'Es una consulta institucional.'}
  if(id==='T8.3'){
    quiz[6]={p:'¿Qué se verifica antes de presentar la acreditación de una sede?',opciones:['Su publicidad','El número de familias','La aprobación y el alcance aplicables a esa sede'],correcta:2,explica:'Cada ubicación requiere revisión.'}
    quiz[7]={p:'¿Puede coordinación prometer una beca universitaria?',opciones:['Sí, a cualquier graduado','Solo puede comunicar beneficios confirmados y sus condiciones','Sí, si hay una reunión prevista'],correcta:1,explica:'Consulta la documentación oficial.'}
  }
  return {resumen:uno,objetivos:[titulo,caso],lecciones,quiz,practica:{situacion:caso,preguntas:['¿Qué dato debes comprobar primero?','¿Quién toma la decisión y cómo quedará registrada?'],criterio:'La respuesta identifica un hecho verificable, el responsable y el siguiente paso.'},evidencia:caso+' Utiliza datos ficticios.'}
}

export const CONTENIDO = Object.fromEntries(
  Object.entries(BASE).map(([id, base]) => {
    if(id==='T10.6') return [id,viabilidad]
    const l = LECTURAS[id]
    const quiz = [...(base.quiz || []), ...(QUIZ_EXTRA[id] || [])]
    if (TALLERES[id]) return [id,taller(id,quiz)]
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
