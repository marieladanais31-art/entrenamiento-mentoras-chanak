import { useState } from 'react'
import { BLOQUES, numModulo, getModulo, BIBLIOTECA, urlCarpeta, CARPETA_FINAL_URL } from '../data/curriculum'
import { GRUPOS, ROL_POR_ID, TRONCO_COMUN, MODULOS_DESARROLLO, grupoDe, modulosObligatorios, tieneContactoDirecto } from '../data/roles'
import EligeRama from './EligeRama'
import { FUNCIONES } from '../data/funciones'
import { resumenMentora, estadoBloque, horasBloqueCompletadas } from '../lib/calculos'
import ProgressRing from './ui/ProgressRing'
import EstadoBadge from './ui/EstadoBadge'
import { useIdioma } from '../i18n/idioma'
import { traducirBloques } from '../data/curriculum.en'
import RutaRoles from './RutaRoles'
import PlanFormacion from './PlanFormacion'
import SolicitudCertificacion from './SolicitudCertificacion'

// Inicio → Paso 1 Tronco común → Paso 2 Elige tu rama → Paso 3 Tu ruta → Módulo
export default function Dashboard({
  mentora,
  progreso,
  esAdmin,
  viendoOtra,
  onAbrirBloque,
  onAbrirModulo,
  onVerHoras,
  onVerOperativa,
  onVerGuias,
  onVerCoordinacion,
  onVerCertificado,
  roles = [],
  origenRoles = 'asignados',
  rolesPendientes = [],
  rolesAsignados = [],
  solicitud = null,
  onElegirRama,
  contactoMenores = null,
  onVerRol,
  onVerEstrategia,
  onVerFuncion,
}) {
  const { t, idioma } = useIdioma()
  const [cambiandoRama, setCambiandoRama] = useState(false)
  const r = resumenMentora(progreso, { roles, contactoMenores })
  const bloques = traducirBloques(BLOQUES, idioma)
  const mods = progreso?.modulos || {}
  const hecho = (id) => ['completado', 'reconocido'].includes(mods[id]?.estado)
  const existe = (id) => Boolean(getModulo(id))

  // ── Ramas activas ──
  const grupos = [...new Set(roles.map((id) => grupoDe(id)).filter(Boolean))]
  const esMentorOCoord = grupos.includes('mentor') || grupos.includes('coordinator')
  const esCoord = grupos.includes('coordinator')
  const esEstrategico = grupos.includes('estrategico')

  // ── Paso 1: tronco común (+ desarrollo infantil si hay contacto directo) ──
  const directo = tieneContactoDirecto(roles, contactoMenores)
  const troncoIds = [...TRONCO_COMUN, ...(directo ? MODULOS_DESARROLLO : [])].filter(existe)
  const troncoHechos = troncoIds.filter(hecho).length

  // ── Paso 3: módulos propios de la rama (sin repetir el tronco) ──
  const obligatorios = roles.length ? modulosObligatorios(roles, contactoMenores).filter(existe) : troncoIds
  const orden = (id) => ({'T3.4':300,'T3.3':301}[id] ?? Number(id.slice(1).split('.')[0])*100+10)
  const ramaIds = obligatorios.filter((id) => !troncoIds.includes(id)).sort((a,b)=>orden(a)-orden(b))
  const ramaHechos = ramaIds.filter(hecho).length
  const ramaPorBloque = bloques
    .map((b) => ({ ...b, propios: b.modulos.filter((m) => ramaIds.includes(m.id)).sort((a,b)=>orden(a.id)-orden(b.id)) }))
    .filter((b) => b.propios.length)

  // ── Contadores y horas sobre SU ruta (no sobre el catálogo completo) ──
  const todos = [...new Set([...troncoIds, ...ramaIds])]
  const completados = todos.filter(hecho).length
  const enCurso = todos.filter((id) => mods[id]?.estado === 'en_curso').length

  const siguienteId =
    todos.find((id) => (esAdmin || r.nivel1Completo || getModulo(id)?.nivel !== 2) && mods[id]?.estado === 'en_curso') ||
    troncoIds.find((id) => !hecho(id)) ||
    ramaIds.find((id) => (esAdmin || r.nivel1Completo || getModulo(id)?.nivel !== 2) && !hecho(id))
  const siguiente = siguienteId ? getModulo(siguienteId) : null

  const nombreRamas = grupos.map((g) => GRUPOS[g]?.nombre).join(' + ')
  const especialidades = roles.map((id) => ROL_POR_ID[id]?.nombreEs || ROL_POR_ID[id]?.nombre).filter(Boolean)
  const mostrarSelector = !viendoOtra && onElegirRama && ((origenRoles === 'ninguno' && !rolesPendientes.length) || cambiandoRama)

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border-t-4 border-[#6EA236] bg-[#133854] p-6 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#88C448]">
              {idioma === 'es' ? 'TRAINUP 2027   /   CHANAK' : 'TRAINUP 2027   /   CHANAK'}
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {esAdmin && !viendoOtra ? 'Administración · Vista completa' : grupos.length ? `Rama ${nombreRamas}` : 'Tronco común'}
            </h1>
          </div>
          <img
            src="/logo-chanak.png"
            alt="Chanak International Academy"
            className="hidden h-14 w-14 rounded-xl bg-white p-1.5 shadow-sm sm:block"
          />
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button onClick={onVerGuias} className="rounded-xl bg-white p-4 text-left text-navy">
            <span className="block text-xs font-bold uppercase tracking-widest text-teal">Biblioteca</span>
            <b className="block text-xl">Mis manuales →</b>
            <span className="text-sm">Mentor, coordinación y familias · Guías con pantallas</span>
          </button>
          <button onClick={onVerHoras} className="rounded-xl bg-[#E9F3DA] p-4 text-left text-navy">
            <span className="block text-xs font-bold uppercase tracking-widest text-teal">Mi formación</span>
            <b className="block text-xl">Prácticas y horas →</b>
            <span className="text-sm">Mentor · 180 h   /   Coordinación · 300 h acumuladas</span>
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold">
          <a className="underline" href="#ruta">{idioma === 'en' ? 'My modules' : 'Mis módulos'}</a>
          <a className="underline" href="#avance">{idioma === 'en' ? 'My progress' : 'Mi progreso'}</a>
          {esMentorOCoord && <a className="underline" href="#certificacion">{idioma === 'en' ? 'My certification' : 'Mi certificación'}</a>}
        </div>
        <div className="mt-4 grid gap-2 rounded-xl bg-white/10 p-3 text-xs sm:grid-cols-3">
          <div>
            <b className="block text-gold">{idioma === 'en' ? '1. Your progress is saved' : '1. Tu progreso se guarda'}</b>
            <span className="text-white/85">{idioma === 'en' ? 'Continue right where you left off at your own pace.' : 'Continúa donde lo dejaste, a tu ritmo.'}</span>
          </div>
          <div>
            <b className="block text-gold">{idioma === 'en' ? '2. Certified Mentor' : '2. Mentor Certificado'}</b>
            <span className="text-white/85">{idioma === 'en' ? 'Issued after completing Mentor track + 180 verified hours.' : 'Al terminar la ruta de Mentor + 180 h verificadas.'}</span>
          </div>
          <div>
            <b className="block text-gold">{idioma === 'en' ? '3. Certified Coordinator' : '3. Coordinador Certificado'}</b>
            <span className="text-white/85">{idioma === 'en' ? 'Issued after completing Coordinator track + 300 cumulative verified hours.' : 'Al terminar Coordinador + 300 h acumuladas verificadas.'}</span>
          </div>
        </div>
      </section>

      <div id="avance" className="scroll-mt-24" />
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <ProgressRing valor={completados} meta={todos.length || 1} />
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold text-navy">{mentora.nombre}</h2>
            <p className="text-sm text-navy/60">
              {especialidades.length ? especialidades.join(' · ') : 'Sin rama todavía'}
              {rolesPendientes.length > 0 && ` · ${rolesPendientes.length} pendiente(s) de confirmación`}
              {viendoOtra && t('panel.vistaAdmin')}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <Stat n={completados} etiqueta={t('panel.completados')} color="text-gold" />
              <Stat n={enCurso} etiqueta={t('panel.enCurso')} color="text-teal" />
              <Stat n={todos.length - completados - enCurso} etiqueta={t('panel.pendientes')} color="text-navy/50" />
            </div>
          </div>
        </div>
      </section>

      {siguiente && !viendoOtra && (
        <button
          onClick={() =>
            onAbrirModulo(
              siguiente.id,
              troncoIds.includes(siguiente.id)
                ? { origen: 'tronco', listaIds: troncoIds, indice: troncoIds.indexOf(siguiente.id) }
                : { origen: 'rama', listaIds: ramaIds, indice: ramaIds.indexOf(siguiente.id) }
            )
          }
          className="flex w-full items-center gap-3 rounded-2xl bg-teal px-4 py-4 text-left text-white shadow-sm transition hover:bg-teal/90"
        >
          <span className="text-2xl" aria-hidden>▶</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-bold uppercase tracking-wide text-white/75">
              {mods[siguiente.id]?.estado === 'en_curso' ? t('panel.continuar') : t('panel.siguiente')}
              {troncoIds.includes(siguiente.id) && ` · Tronco común (${troncoIds.indexOf(siguiente.id) + 1} de ${troncoIds.length})`}
            </span>
            <span className="block text-sm font-bold">{numModulo(siguiente.id)} · {siguiente.titulo}</span>
          </span>
          <span className="shrink-0">→</span>
        </button>
      )}


      <div id="ruta" className="scroll-mt-24" />
      <Paso numero={1} titulo="Tronco común · para todas las personas" hechos={troncoHechos} total={troncoIds.length}
        sub="Quién es Chanak, el modelo 60/20/20, Off-Campus, Dual Diploma, Microschools y Life Skills, safeguarding y protección de datos.">
        <ListaModulos ids={troncoIds} mods={mods} esTronco onAbrirModulo={onAbrirModulo} />
        {directo && <p className="mt-2 text-[11px] text-navy/55">Incluye Desarrollo infantil y adolescente (Bloque 9), obligatorio por tener contacto directo con menores.</p>}
      </Paso>

      {/* PASO 2 · RAMA */}
      {mostrarSelector ? (
        <EligeRama
          actual={solicitud?.funciones || []}
          datosPrevios={solicitud?.datosEstrategico || null}
          onGuardar={async (f, extra) => { await onElegirRama(f, extra); setCambiandoRama(false) }}
          onCancelar={cambiandoRama ? () => setCambiandoRama(false) : undefined}
        />
      ) : (
        <section className="rounded-2xl border border-teal/30 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-[12px] font-bold uppercase tracking-[0.18em] text-teal">Paso 2 · Tu rama</div>
            {!viendoOtra && onElegirRama && (
              <button
                onClick={() => setCambiandoRama(true)}
                className="rounded-lg bg-teal/10 px-3 py-1 text-xs font-bold text-teal hover:bg-teal hover:text-white transition"
              >
                {solicitud ? '✏️ Cambiar rama' : '🎯 Elegir rama'}
              </button>
            )}
          </div>

          {grupos.length ? (
            <>
              <p className="mt-1 text-lg font-bold text-navy">{nombreRamas}</p>
              <p className="text-sm text-navy/70">{especialidades.join(' · ')}</p>
              <ul className="mt-2 space-y-1 text-xs">
                {roles.map((id) => (
                  <li key={id} className="rounded-lg bg-teal/10 px-3 py-1.5 text-navy/80">
                    ✓ {ROL_POR_ID[id]?.nombreEs || ROL_POR_ID[id]?.nombre} · {rolesAsignados.includes(id) ? 'asignada por dirección' : 'activa (acceso libre)'}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 text-sm text-navy/70">{viendoOtra ? 'Esta persona todavía no tiene rama activa.' : 'Todavía no tienes rama activa.'}</p>
          )}

          {rolesPendientes.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs">
              {rolesPendientes.map((id) => (
                <li key={id} className="rounded-lg bg-gold/15 px-3 py-1.5 text-navy">
                  ⏳ {ROL_POR_ID[id]?.nombreEs || ROL_POR_ID[id]?.nombre} · pendiente de confirmación por {GRUPOS[grupoDe(id)]?.confirma}
                </li>
              ))}
            </ul>
          )}

          {/* Formulario Estratégico ya enviado (solo visible para el propio solicitante o Admin) */}
          {solicitud?.datosEstrategico && (esAdmin || !viendoOtra) && (
            <div className="rounded-xl border border-gold/40 bg-gold/10 p-3 text-xs text-navy/85 space-y-1">
              <div className="font-bold text-navy flex items-center gap-1.5">
                <span>📋</span> {idioma === 'en' ? 'Strategic request recorded:' : 'Solicitud estratégica registrada:'}
              </div>
              {solicitud.datosEstrategico.alcance && (
                <div className="text-[11px]"><b>{idioma === 'en' ? 'Scope:' : 'Alcance:'}</b> {solicitud.datosEstrategico.alcance}</div>
              )}
            </div>
          )}

          {!viendoOtra && onElegirRama && (
            <div className="pt-2 border-t border-navy/10 flex flex-wrap gap-2">
              <button
                onClick={() => setCambiandoRama(true)}
                className="rounded-lg bg-teal px-3 py-1.5 text-xs font-bold text-white hover:bg-teal/90 transition shadow-xs"
              >
                {solicitud ? '✏️ Cambiar mi elección de rama' : '🎯 Elegir o ampliar mi rama'}
              </button>
              <button
                onClick={() => setCambiandoRama(true)}
                className="rounded-lg bg-gold/30 px-3 py-1.5 text-xs font-bold text-navy hover:bg-gold/50 transition border border-gold/40"
              >
                📋 Formulario y Requisitos para Rama Estratégica →
              </button>
            </div>
          )}
        </section>
      )}

      {/* PASO 3 · RUTA DE LA RAMA */}
      {ramaIds.length > 0 && (
        <Paso numero={3} titulo={`Tu ruta · ${nombreRamas}`} hechos={ramaHechos} total={ramaIds.length}
          sub={esCoord ? 'Coordinator Track se desbloquea al completar los módulos de Mentor.' : 'Módulos propios de tu rama, sin repetir el tronco común.'}>
          <div className="space-y-3">
            {ramaPorBloque.map((b) => {
              const bloqueado = b.nivel === 2 && !r.nivel1Completo && !esAdmin
              return (
                <div key={b.id} className={`rounded-xl bg-cream p-3 ${bloqueado ? 'opacity-55' : ''}`}>
                  <button onClick={bloqueado ? undefined : () => onAbrirBloque(b.id)} className="text-left text-[12px] font-bold uppercase tracking-wide text-teal hover:underline">
                    {t('panel.bloque', { n: b.numero })} · {b.titulo} {bloqueado ? '🔒' : '→'}
                  </button>
                  {!bloqueado && (
                    <ListaModulos
                      ids={b.propios.map((m) => m.id)}
                      mods={mods}
                      onAbrirModulo={onAbrirModulo}
                      contexto={{ origen: 'rama', listaIds: ramaIds }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </Paso>
      )}

      {/* MI TRABAJO · guía operativa de cada función activa */}
      {roles.some((id) => FUNCIONES[id]) && onVerFuncion && (
        <section className="rounded-2xl border-2 border-gold bg-white p-5 shadow-sm">
          <div className="text-[12px] font-bold uppercase tracking-[0.18em] text-gold">Mi trabajo</div>
          <p className="mt-1 text-sm text-navy/70">Tu rutina, qué hacer en cada caso, a quién escalar y las pantallas que usas.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {roles.filter((id) => FUNCIONES[id]).map((id) => (
              <button key={id} onClick={() => onVerFuncion(id)} className="rounded-xl bg-cream px-4 py-3 text-left hover:bg-gold/15">
                <span className="block text-sm font-bold text-navy">{FUNCIONES[id].titulo} →</span>
                <span className="block text-xs text-navy/60">{FUNCIONES[id].rutina.length} tareas de rutina · {FUNCIONES[id].casos.length} casos</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2">
        {esMentorOCoord && <Acceso icono="🖥" titulo={idioma === 'en' ? 'SIS Operations' : 'Operativa SIS'} sub={idioma === 'en' ? 'Enrollment, records, and tracking' : 'Matrícula, expediente y seguimiento'} onClick={onVerOperativa} tono="navy" />}
        {(esCoord || esAdmin) && <Acceso icono="📑" titulo={idioma === 'en' ? 'SIS Coordination' : 'Coordinación SIS'} sub={idioma === 'en' ? 'Academic review and oversight' : 'Revisión y control académico'} onClick={onVerCoordinacion} tono="navy" />}
        {esEstrategico && <Acceso icono="🌎" titulo={idioma === 'en' ? 'Families & Partnerships' : 'Familias y alianzas'} sub={idioma === 'en' ? 'Guidance and campus onboarding' : 'Orientación y apertura de sedes'} onClick={onVerEstrategia} tono="teal" />}
      </section>

      {/* Avance por rol y sistemas */}
      {roles.length > 0 && (
        <RutaRoles progreso={progreso} roles={roles} contactoMenores={contactoMenores} onAbrirModulo={onAbrirModulo} onVerRol={onVerRol} idioma={idioma} />
      )}

      {r.reconocidos > 0 && (
        <p className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          ♻️ {t('panel.reconocidos', { n: r.reconocidos })}
        </p>
      )}

      <div id="certificacion" className="scroll-mt-24" />
      {esMentorOCoord && <SolicitudCertificacion
        perfilId={mentora.id} progreso={progreso} roles={roles}
        contactoMenores={contactoMenores} soloLectura={viendoOtra}
      />}

      {/* Certificación */}
      {r.elegibleCoordinadora ? (
        <BannerCert titulo={t('panel.elegibleCoord')} detalle={t('panel.elegibleCoordSub')} onVer={() => onVerCertificado(2)} />
      ) : r.elegibleMentor ? (
        <BannerCert titulo={t('panel.elegibleMentor')} detalle={t('panel.elegibleMentorSub')} onVer={() => onVerCertificado(1)} />
      ) : null}
      {esMentorOCoord && (
        <details className="rounded-2xl bg-white p-4 shadow-sm">
          <summary className="cursor-pointer text-sm font-bold text-navy">🎓 Certificación Mentor 180 h / Coordinator 300 h</summary>
          <div className="mt-3"><PlanFormacion /></div>
        </details>
      )}

      {/* Biblioteca práctica de documentos oficiales (Drive) */}
      {esAdmin && <details className="rounded-2xl bg-white p-4 shadow-sm">
        <summary className="cursor-pointer text-sm font-bold text-navy">🔒 Biblioteca documental interna · solo administración</summary>
        <p className="mt-2 text-xs text-navy/60">{t('panel.bibliotecaSub')}</p>
        <ul className="mt-3 space-y-2.5">
          {BIBLIOTECA.map((b) => (
            <li key={b.carpeta} className="rounded-xl bg-cream px-3 py-2.5">
              <a href={urlCarpeta(b.carpeta)} target="_blank" rel="noreferrer" className="text-xs font-bold text-teal hover:underline">{b.carpeta} →</a>
              <div className="mt-1 text-xs leading-relaxed text-navy/70"><b>Mentor:</b> {b.mentor}</div>
              <div className="text-xs leading-relaxed text-navy/70"><b>Coordinator:</b> {b.coordinador}</div>
            </li>
          ))}
        </ul>
        <a href={CARPETA_FINAL_URL} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs font-semibold text-teal hover:underline">{t('panel.bibliotecaTodo')} →</a>
      </details>}

      {/* Administración: catálogo completo de bloques */}
      {esAdmin && (
        <details className="rounded-2xl bg-white p-4 shadow-sm">
          <summary className="cursor-pointer text-sm font-bold text-navy">🗂 Catálogo completo de bloques (solo administración)</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {bloques.map((b) => (
              <TarjetaBloque key={b.id} esAdmin bloque={b} estado={estadoBloque(progreso, b)} horasHechas={horasBloqueCompletadas(progreso, b)} onClick={() => onAbrirBloque(b.id)} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

function Paso({ numero, titulo, sub, hechos, total, children }) {
  const pct = total ? Math.round((hechos / total) * 100) : 0
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[12px] font-bold uppercase tracking-[0.18em] text-teal">Paso {numero}</div>
          <h3 className="text-lg font-bold text-navy">{titulo}</h3>
          <p className="text-xs text-navy/60">{sub}</p>
        </div>
        <span className="shrink-0 text-sm font-bold text-navy">{hechos}/{total}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/10">
        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-gold' : 'bg-teal'}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function ListaModulos({ ids, mods, onAbrirModulo, esTronco = false, contexto = null }) {
  return (
    <ul className="mt-1 space-y-1.5">
      {ids.map((id, idx) => {
        const m = getModulo(id)
        const estado = mods[id]?.estado || 'pendiente'
        const numConsecutivo = idx + 1
        return (
          <li key={id}>
            <button
              onClick={() =>
                onAbrirModulo(
                  id,
                  contexto || (esTronco ? { origen: 'tronco', listaIds: ids, indice: idx } : undefined)
                )
              }
              className="flex w-full items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-left text-sm shadow-xs transition hover:bg-teal/5 hover:shadow-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal/15 text-[11px] font-extrabold text-teal">
                {numConsecutivo}
              </span>
              <span className="w-10 shrink-0 text-[11px] font-semibold text-navy/45">
                {numModulo(id)}
              </span>
              <span className="min-w-0 flex-1 text-navy font-medium leading-snug">{m?.titulo}</span>
              <EstadoBadge estado={estado} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Acceso({ icono, titulo, sub, onClick, tono }) {
  const c = tono === 'teal' ? 'border-teal/25 bg-teal/6 hover:bg-teal/12' : 'border-navy/15 bg-white hover:bg-cream'
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition ${c}`}>
      <span className="text-xl" aria-hidden>{icono}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold text-navy">{titulo}</span>
        <span className="block text-sm text-navy/60">{sub}</span>
      </span>
      <span className="shrink-0 text-teal">→</span>
    </button>
  )
}

function Stat({ n, etiqueta, color }) {
  return (
    <div className="rounded-xl bg-cream px-2 py-2">
      <div className={`text-lg font-bold ${color}`}>{n}</div>
      <div className="text-[12px] font-medium text-navy/60">{etiqueta}</div>
    </div>
  )
}

function BannerCert({ titulo, detalle, onVer }) {
  const { t } = useIdioma()
  return (
    <div className="rounded-2xl border-2 border-gold bg-gold/12 px-4 py-4">
      <div className="text-sm leading-relaxed text-navy">
        🎓 <b>{titulo}</b>
        <div className="mt-0.5 text-xs text-navy/70">{detalle}</div>
      </div>
      <button onClick={onVer} className="mt-3 w-full rounded-xl bg-gold py-2.5 text-sm font-bold text-navy transition hover:bg-gold/90">
        {t('panel.verCertificado')}
      </button>
    </div>
  )
}

function TarjetaBloque({ esAdmin, bloque, estado, horasHechas, onClick }) {
  const { t } = useIdioma()
  const pct = bloque.horas > 0 ? Math.round((horasHechas / bloque.horas) * 100) : 0
  const bloqueado = estado === 'bloqueado'
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`rounded-2xl bg-white p-4 text-left shadow-sm transition ${bloqueado ? 'opacity-55' : 'hover:shadow-md active:scale-[0.99]'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-[13px] font-bold uppercase tracking-wider text-teal">
          {t('panel.bloque', { n: bloque.numero })} · {bloque.categoria}
        </div>
        <EstadoBadge estado={estado} />
      </div>
      <div className="mt-1 text-sm font-semibold leading-snug text-navy">{bloque.titulo}</div>
      <div className="mt-2 flex items-center justify-between text-xs text-navy/55">
        <span>{t('panel.modulos', { n: bloque.modulos.length })}</span>
        {esAdmin && <span>{horasHechas}/{bloque.horas}h</span>}
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-navy/10">
        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-gold' : 'bg-teal'}`} style={{ width: `${pct}%` }} />
      </div>
    </button>
  )
}
