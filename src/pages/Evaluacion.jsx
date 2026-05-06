// src/pages/Evaluacion.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getAlumnos, getActividades, getCalificaciones, upsertCalificacion } from '../lib/supabase'
import { Save, Download } from 'lucide-react'

function notaClass(n) {
  if (n === null || n === undefined || n === '') return 'nota-vacia'
  const v = Number(n)
  if (v >= 7) return 'nota-alta'
  if (v >= 5) return 'nota-media'
  return 'nota-baja'
}

function calcMedia(notas, actividades) {
  const cals = notas.filter(n => n.nota !== null && n.nota !== undefined && n.nota !== '')
  if (!cals.length) return null
  let sumPeso = 0, sumPond = 0
  cals.forEach(c => {
    const act = actividades.find(a => a.id === c.actividad_id)
    if (act) {
      sumPond += Number(c.nota) * Number(act.peso)
      sumPeso += Number(act.peso)
    }
  })
  if (!sumPeso) return null
  return (sumPond / sumPeso).toFixed(2)
}

// ── Feature 3: Exportar a Séneca ────────────────────────────────
function exportarSeneca(alumnos, actividades, calificaciones, config) {
  const curso   = config?.curso_escolar ?? ''
  const modulo  = config?.modulo        ?? 'Gestión Financiera'
  const grupo   = config?.grupo         ?? ''

  // Cabecera informativa (línea de comentario compatible con Séneca)
  const meta = [
    `# Módulo: ${modulo}`,
    `# Grupo: ${grupo}  Curso: ${curso}`,
    `# Exportado: ${new Date().toLocaleDateString('es-ES')}`,
    '',
  ]

  // Cabeceras de columnas
  const headers = [
    'Apellidos',
    'Nombre',
    'Email / NIA',
    ...actividades.map(a => `${a.titulo} (${a.peso}%)`),
    'Media ponderada',
    'Calificación final',
  ]

  // Filas de alumnos
  const rows = alumnos.map(alumno => {
    const notasAlumno = actividades.map(act => {
      const cal = calificaciones[alumno.id]?.[act.id]
      return cal?.nota ?? ''
    })
    const notasObj = actividades.map(act => ({
      actividad_id: act.id,
      nota: calificaciones[alumno.id]?.[act.id]?.nota,
    }))
    const media = calcMedia(notasObj, actividades)
    const mediaNum = media !== null ? Number(media) : null
    const calFinal = mediaNum === null ? ''
      : mediaNum >= 9 ? 'Sobresaliente'
      : mediaNum >= 7 ? 'Notable'
      : mediaNum >= 6 ? 'Bien'
      : mediaNum >= 5 ? 'Suficiente'
      : 'Insuficiente'

    return [
      alumno.apellidos,
      alumno.nombre,
      alumno.email,
      ...notasAlumno,
      media ?? '',
      calFinal,
    ]
  })

  const allLines = [
    ...meta,
    headers.join(';'),
    ...rows.map(r => r.map(v => String(v ?? '').replace(/;/g, ',')).join(';')),
  ]

  const csv  = allLines.join('\r\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href     = url
  link.download = `seneca_${modulo.replace(/\s+/g, '_')}_${curso.replace('/', '-')}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export default function Evaluacion() {
  const { isProfesor } = useAuth()
  const [alumnos,       setAlumnos]       = useState([])
  const [actividades,   setActividades]   = useState([])
  const [calificaciones,setCalificaciones]= useState({})
  const [dirty,         setDirty]         = useState({})
  const [loading,       setLoading]       = useState(true)
  const [saving,        setSaving]        = useState(false)
  const [msg,           setMsg]           = useState('')
  const [config,        setConfig]        = useState({})

  async function load() {
    const [al, act, cals] = await Promise.all([getAlumnos(), getActividades(), getCalificaciones()])

    // Cargar configuración del curso para el export
    let cfg = {}
    try {
      const { supabase } = await import('../lib/supabase')
      const { data } = await supabase.from('configuracion').select('*')
      if (data) data.forEach(r => { cfg[r.clave] = r.valor })
    } catch (_) {}
    setConfig(cfg)

    setAlumnos(al.data || [])
    setActividades(act.data || [])
    const map = {}
    ;(cals.data || []).forEach(c => {
      if (!map[c.alumno_id]) map[c.alumno_id] = {}
      map[c.alumno_id][c.actividad_id] = { nota: c.nota, comentario: c.comentario }
    })
    setCalificaciones(map)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function handleNotaChange(alumnoId, actividadId, value) {
    setCalificaciones(prev => ({
      ...prev,
      [alumnoId]: {
        ...(prev[alumnoId] || {}),
        [actividadId]: { nota: value === '' ? null : Number(value), comentario: '' },
      },
    }))
    setDirty(prev => ({ ...prev, [`${alumnoId}_${actividadId}`]: true }))
  }

  async function saveAll() {
    setSaving(true)
    const updates = []
    Object.entries(dirty).forEach(([key]) => {
      const [alumnoId, actividadId] = key.split('_')
      const cal = calificaciones[alumnoId]?.[actividadId]
      if (cal !== undefined) {
        updates.push(upsertCalificacion({
          alumno_id:    alumnoId,
          actividad_id: actividadId,
          nota:         cal.nota,
          comentario:   cal.comentario || '',
        }))
      }
    })
    await Promise.all(updates)
    setDirty({})
    setMsg('Calificaciones guardadas correctamente')
    setTimeout(() => setMsg(''), 3000)
    setSaving(false)
  }

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  if (!isProfesor) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Evaluación</h1>
            <p className="page-sub">Solo el profesor puede acceder al libro de calificaciones</p>
          </div>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Para ver tus notas accede a <strong>Mis notas</strong> en el menú lateral.
          </p>
        </div>
      </div>
    )
  }

  const hasDirty = Object.keys(dirty).length > 0

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Libro de calificaciones</h1>
          <p className="page-sub">{alumnos.length} alumnos · {actividades.length} actividades</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {/* Feature 3: Exportar a Séneca */}
          <button
            className="btn btn-ghost"
            onClick={() => exportarSeneca(alumnos, actividades, calificaciones, config)}
            title="Exportar calificaciones en formato compatible con el portal Séneca (CSV)"
          >
            <Download size={15} /> Exportar a Séneca
          </button>
          <button className="btn btn-primary" onClick={saveAll} disabled={!hasDirty || saving}>
            <Save size={15} /> {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {msg && (
        <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{msg}</div>
      )}
      {hasDirty && (
        <div className="alert" style={{ background: 'var(--warning-bg)', color: 'var(--warning)', marginBottom: '1rem' }}>
          Tienes cambios sin guardar
        </div>
      )}

      {/* Indicación export Séneca */}
      <div className="alert" style={{ background: 'var(--info-bg)', color: 'var(--info)', marginBottom: '1rem', fontSize: 13 }}>
        <strong>Exportar a Séneca:</strong> Descarga un CSV semicolon-separated listo para importar
        en <em>Séneca → Evaluación → Importar calificaciones</em>. Configura el curso en{' '}
        <strong>Configuración</strong> para que aparezcan los datos del grupo.
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th style={{ minWidth: 180, position: 'sticky', left: 0, background: 'var(--surface2)', zIndex: 2 }}>
                  Alumno
                </th>
                {actividades.map(act => (
                  <th key={act.id} style={{ textAlign: 'center', minWidth: 110, fontSize: 10 }}>
                    <div>{act.titulo}</div>
                    <div style={{ color: 'var(--text-light)', fontWeight: 400, marginTop: 2 }}>
                      {act.peso}% · {act.tipo}
                    </div>
                    {act.ra && (
                      <div style={{ marginTop: 2 }}>
                        <span className="badge-ra" style={{ fontSize: 9, padding: '1px 5px' }}>{act.ra}</span>
                      </div>
                    )}
                  </th>
                ))}
                <th style={{ textAlign: 'center', minWidth: 80 }}>Media</th>
              </tr>
            </thead>
            <tbody>
              {alumnos.map(alumno => {
                const notas = Object.entries(calificaciones[alumno.id] || {}).map(([actividadId, c]) => ({
                  actividad_id: actividadId, nota: c.nota,
                }))
                const media = calcMedia(notas, actividades)
                return (
                  <tr key={alumno.id}>
                    <td style={{ position: 'sticky', left: 0, background: 'var(--surface)', zIndex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: 13.5 }}>{alumno.apellidos}, {alumno.nombre}</div>
                    </td>
                    {actividades.map(act => {
                      const val       = calificaciones[alumno.id]?.[act.id]?.nota
                      const isDirty   = dirty[`${alumno.id}_${act.id}`]
                      return (
                        <td key={act.id} style={{ textAlign: 'center', padding: '8px 10px' }}>
                          <input
                            className="nota-input"
                            type="number" min="0" max={act.nota_maxima} step="0.1"
                            value={val === null || val === undefined ? '' : val}
                            onChange={e => handleNotaChange(alumno.id, act.id, e.target.value)}
                            style={isDirty ? { borderColor: 'var(--gold)' } : {}}
                          />
                        </td>
                      )
                    })}
                    <td style={{ textAlign: 'center' }}>
                      <span className={`nota-cell ${notaClass(media)}`}>{media ?? '—'}</span>
                    </td>
                  </tr>
                )
              })}
              {alumnos.length === 0 && (
                <tr>
                  <td colSpan={actividades.length + 2} className="empty-state">
                    No hay alumnos registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
