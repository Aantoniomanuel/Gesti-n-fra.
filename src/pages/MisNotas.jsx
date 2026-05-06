// src/pages/MisNotas.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getCalificaciones, getActividades } from '../lib/supabase'

function notaClass(n) {
  if (n === null || n === undefined) return 'nota-vacia'
  if (n >= 7) return 'nota-alta'
  if (n >= 5) return 'nota-media'
  return 'nota-baja'
}

export default function MisNotas() {
  const { profile } = useAuth()
  const [cals, setCals] = useState([])
  const [actividades, setActividades] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [c, a] = await Promise.all([
        getCalificaciones(profile.id),
        getActividades()
      ])
      setCals(c.data || [])
      setActividades(a.data || [])
      setLoading(false)
    }
    if (profile?.id) load()
  }, [profile])

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  const calMap = {}
  cals.forEach(c => { calMap[c.actividad_id] = c })

  const notasCalificadas = cals.filter(c => c.nota !== null)
  const media = notasCalificadas.length
    ? actividades.reduce((sum, act) => {
        const c = calMap[act.id]
        if (c?.nota !== null && c?.nota !== undefined) return sum + c.nota * Number(act.peso)
        return sum
      }, 0) / actividades.reduce((sum, act) => {
        const c = calMap[act.id]
        if (c?.nota !== null && c?.nota !== undefined) return sum + Number(act.peso)
        return sum
      }, 0)
    : null

  const tipoLabel = { examen: 'Examen', practica: 'Práctica', trabajo: 'Trabajo', participacion: 'Participación' }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mis notas</h1>
          <p className="page-sub">{profile?.nombre} {profile?.apellidos}</p>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid-stats" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card">
          <div className="stat-label">Nota media</div>
          <div className={`stat-num ${notaClass(media)}`} style={{ fontSize: 32 }}>
            {media !== null && !isNaN(media) ? media.toFixed(2) : '—'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Actividades calificadas</div>
          <div className="stat-num">{notasCalificadas.length} / {actividades.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Aprobadas (≥ 5)</div>
          <div className="stat-num" style={{ color: 'var(--success)' }}>
            {notasCalificadas.filter(c => c.nota >= 5).length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Suspensas (< 5)</div>
          <div className="stat-num" style={{ color: 'var(--danger)' }}>
            {notasCalificadas.filter(c => c.nota < 5).length}
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Actividad</th>
                <th>Tipo</th>
                <th>Unidad</th>
                <th style={{ textAlign: 'center' }}>Peso</th>
                <th style={{ textAlign: 'center' }}>Nota</th>
                <th>Comentario</th>
              </tr>
            </thead>
            <tbody>
              {actividades.map(act => {
                const cal = calMap[act.id]
                const nota = cal?.nota
                return (
                  <tr key={act.id}>
                    <td style={{ fontWeight: 500 }}>{act.titulo}</td>
                    <td><span className={`badge badge-${act.tipo}`}>{tipoLabel[act.tipo] || act.tipo}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{act.unidades?.titulo || '—'}</td>
                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>{act.peso}%</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`nota-cell ${notaClass(nota)}`} style={{ fontSize: 16 }}>
                        {nota !== null && nota !== undefined ? nota : '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: cal?.comentario ? 'normal' : 'italic' }}>
                      {cal?.comentario || (cal ? '' : 'Sin calificar')}
                    </td>
                  </tr>
                )
              })}
              {actividades.length === 0 && (
                <tr><td colSpan={6} className="empty-state">No hay actividades registradas aún</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
