// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUnidades, getActividades, getMateriales, getEventos, getCalificaciones } from '../lib/supabase'
import { BookOpen, FolderOpen, ClipboardList, Calendar } from 'lucide-react'
import { format, isAfter, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Dashboard() {
  const { profile, isProfesor } = useAuth()
  const [stats, setStats] = useState({ unidades: 0, materiales: 0, actividades: 0, eventos: 0 })
  const [proximos, setProximos] = useState([])
  const [recientes, setRecientes] = useState([])
  const [resumenNotas, setResumenNotas] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [u, m, a, e] = await Promise.all([
        getUnidades(), getMateriales(), getActividades(), getEventos()
      ])
      setStats({
        unidades:   u.data?.length ?? 0,
        materiales: m.data?.length ?? 0,
        actividades: a.data?.length ?? 0,
        eventos:    e.data?.length ?? 0,
      })

      const hoy = new Date()
      const prox = (e.data ?? [])
        .filter(ev => isAfter(parseISO(ev.fecha), hoy))
        .slice(0, 4)
      setProximos(prox)

      const rec = (m.data ?? []).slice(0, 4)
      setRecientes(rec)

      if (!isProfesor && profile?.id) {
        const { data: cals } = await getCalificaciones(profile.id)
        if (cals && cals.length) {
          const notas = cals.filter(c => c.nota !== null)
          const media = notas.length ? (notas.reduce((s, c) => s + c.nota, 0) / notas.length).toFixed(2) : null
          setResumenNotas({ total: a.data?.length ?? 0, calificadas: notas.length, media })
        }
      }
      setLoading(false)
    }
    load()
  }, [isProfesor, profile])

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  const statItems = [
    { icon: BookOpen, label: 'Unidades', value: stats.unidades, color: '#1a2744' },
    { icon: FolderOpen, label: 'Materiales', value: stats.materiales, color: '#c9a84c' },
    { icon: ClipboardList, label: 'Actividades', value: stats.actividades, color: '#15803d' },
    { icon: Calendar, label: 'Eventos', value: stats.eventos, color: '#1e40af' },
  ]

  const tipoColor = { examen: 'badge-examen', entrega: 'badge-entrega', clase: 'badge-clase', festivo: 'badge-festivo', otro: 'badge-otro' }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Buenos días, {profile?.nombre}</h1>
          <p className="page-sub">
            {isProfesor ? 'Panel del profesor · Gestión Financiera' : 'Tu espacio de estudio · Gestión Financiera'}
          </p>
        </div>
      </div>

      <div className="grid-stats">
        {statItems.map(({ icon: Icon, label, value, color }) => (
          <div className="stat-card" key={label}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ background: color + '15', borderRadius: 8, padding: 7, display: 'flex' }}>
                <Icon size={16} color={color} />
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
            </div>
            <div className="stat-num">{value}</div>
          </div>
        ))}
      </div>

      {!isProfesor && resumenNotas && (
        <div className="card" style={{ marginBottom: '1.5rem', background: 'var(--navy)', color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tu nota media actual</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 700, color: '#c9a84c' }}>
                {resumenNotas.media ?? '—'}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>{resumenNotas.calificadas} actividades calificadas</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>de {resumenNotas.total} en total</div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Próximos eventos */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Próximos eventos</h3>
          {proximos.length === 0 && <p className="empty-state">No hay eventos próximos</p>}
          {proximos.map(ev => (
            <div key={ev.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ textAlign: 'center', minWidth: 36 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, lineHeight: 1 }}>
                  {format(parseISO(ev.fecha), 'd')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {format(parseISO(ev.fecha), 'MMM', { locale: es })}
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{ev.titulo}</div>
                {ev.descripcion && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{ev.descripcion}</div>}
              </div>
              <span className={`badge badge-${ev.tipo}`}>{ev.tipo}</span>
            </div>
          ))}
        </div>

        {/* Materiales recientes */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Materiales recientes</h3>
          {recientes.length === 0 && <p className="empty-state">Aún no hay materiales</p>}
          {recientes.map(mat => (
            <div key={mat.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{mat.titulo}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{mat.unidades?.titulo ?? 'General'}</div>
              </div>
              <span className={`badge badge-${mat.tipo}`}>{mat.tipo}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
