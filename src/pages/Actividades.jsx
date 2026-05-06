// src/pages/Actividades.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getActividades, getUnidades, createActividad, updateActividad, deleteActividad, toggleModoExamen } from '../lib/supabase'
import { Plus, Pencil, Trash2, X, ShieldCheck, Shield } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

const TIPOS = ['examen', 'practica', 'trabajo', 'participacion']

const RA_OPTIONS = [
  { value: 'RA1', label: 'RA1 – Patrimonio empresarial' },
  { value: 'RA2', label: 'RA2 – Plan General de Contabilidad' },
  { value: 'RA3', label: 'RA3 – Ciclo contable' },
  { value: 'RA4', label: 'RA4 – Operaciones de tráfico' },
  { value: 'RA5', label: 'RA5 – Inmovilizado y existencias' },
  { value: 'RA6', label: 'RA6 – Financiación e inversión' },
  { value: 'RA7', label: 'RA7 – Análisis de estados financieros' },
  { value: 'RA8', label: 'RA8 – Presupuestos y planificación' },
]

function ModalActividad({ actividad, unidades, onClose, onSaved }) {
  const isEdit = !!actividad
  const [form, setForm] = useState(actividad || {
    titulo: '', descripcion: '', tipo: 'examen', unidad_id: '',
    fecha_entrega: '', peso: '', nota_maxima: 10,
    ra: '', ce: '', modo_examen: false
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true); setError('')
    const payload = {
      ...form,
      unidad_id:     form.unidad_id     || null,
      fecha_entrega: form.fecha_entrega  || null,
      ra:            form.ra             || null,
      ce:            form.ce             || null,
    }
    const { error } = isEdit
      ? await updateActividad(actividad.id, payload)
      : await createActividad(payload)
    if (error) { setError(error.message); setLoading(false); return }
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Editar actividad' : 'Nueva actividad evaluable'}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="form-group">
              <label className="form-label">Título</label>
              <input className="form-input" required value={form.titulo}
                onChange={e => setForm({ ...form, titulo: e.target.value })} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-select" value={form.tipo}
                  onChange={e => setForm({ ...form, tipo: e.target.value })}>
                  {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Unidad</label>
                <select className="form-select" value={form.unidad_id || ''}
                  onChange={e => setForm({ ...form, unidad_id: e.target.value })}>
                  <option value="">— General —</option>
                  {unidades.map(u => <option key={u.id} value={u.id}>UD{u.orden}. {u.titulo}</option>)}
                </select>
              </div>
            </div>

            {/* ── RA y CE (Feature 1) ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Resultado de Aprendizaje (RA)</label>
                <select className="form-select" value={form.ra || ''}
                  onChange={e => setForm({ ...form, ra: e.target.value })}>
                  <option value="">— Sin asignar —</option>
                  {RA_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Criterios de Evaluación (CE)</label>
                <input className="form-input" placeholder="Ej: 1.a, 1.b, 1.c"
                  value={form.ce || ''}
                  onChange={e => setForm({ ...form, ce: e.target.value })}
                  title="Introduce los criterios separados por comas" />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Fecha de entrega</label>
                <input className="form-input" type="date" value={form.fecha_entrega || ''}
                  onChange={e => setForm({ ...form, fecha_entrega: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Peso (%)</label>
                <input className="form-input" type="number" min="0" max="100" required value={form.peso}
                  onChange={e => setForm({ ...form, peso: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Nota máxima</label>
                <input className="form-input" type="number" min="1" max="100" value={form.nota_maxima}
                  onChange={e => setForm({ ...form, nota_maxima: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Descripción / instrucciones</label>
              <textarea className="form-textarea" value={form.descripcion || ''}
                onChange={e => setForm({ ...form, descripcion: e.target.value })} />
            </div>

            {/* ── Modo examen toggle (Feature 2) ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0' }}>
              <button type="button"
                className={`toggle-btn${form.modo_examen ? ' toggle-on' : ''}`}
                onClick={() => setForm({ ...form, modo_examen: !form.modo_examen })}>
                <span className="toggle-knob" />
              </button>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>
                  <ShieldCheck size={13} style={{ marginRight: 5, verticalAlign: 'middle', color: form.modo_examen ? '#92400e' : 'var(--text-muted)' }} />
                  Modo examen
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>
                  Restringe el acceso a materiales y otras pestañas durante la actividad
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear actividad'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Actividades() {
  const { isProfesor } = useAuth()
  const [actividades, setActividades] = useState([])
  const [unidades,    setUnidades]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [modal,       setModal]       = useState(null)
  const [filtroTipo,  setFiltroTipo]  = useState('todos')
  const [toggling,    setToggling]    = useState(null)

  async function load() {
    const [a, u] = await Promise.all([getActividades(), getUnidades()])
    setActividades(a.data || [])
    setUnidades(u.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('¿Eliminar esta actividad? Se perderán todas las calificaciones asociadas.')) return
    await deleteActividad(id)
    load()
  }

  async function handleToggleModoExamen(id, valor) {
    setToggling(id)
    await toggleModoExamen(id, valor)
    setActividades(prev => prev.map(a => a.id === id ? { ...a, modo_examen: valor } : a))
    setToggling(null)
  }

  const filtered   = filtroTipo === 'todos' ? actividades : actividades.filter(a => a.tipo === filtroTipo)
  const pesoTotal  = actividades.reduce((s, a) => s + Number(a.peso || 0), 0)
  const modoExamenActivo = actividades.some(a => a.modo_examen)

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Actividades evaluables</h1>
          <p className="page-sub">
            {actividades.length} actividades · Peso total: {pesoTotal.toFixed(0)}%
            {pesoTotal !== 100 && <span style={{ color: 'var(--danger)', marginLeft: 8 }}>⚠ No suma 100%</span>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {modoExamenActivo && (
            <span className="badge-modo-examen">
              <ShieldCheck size={12} /> Modo examen activo
            </span>
          )}
          {isProfesor && (
            <button className="btn btn-primary" onClick={() => setModal('new')}>
              <Plus size={15} /> Nueva actividad
            </button>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {['todos', ...TIPOS].map(t => (
          <span key={t} className={`chip${filtroTipo === t ? ' active' : ''}`}
            onClick={() => setFiltroTipo(t)}>{t}</span>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Título</th>
                <th>Tipo</th>
                <th>RA</th>
                <th>CE</th>
                <th>Unidad</th>
                <th>Fecha</th>
                <th style={{ textAlign: 'center' }}>Peso</th>
                <th style={{ textAlign: 'center' }}>Nota máx.</th>
                {isProfesor && <th style={{ width: 140 }}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(act => (
                <tr key={act.id} className={act.modo_examen ? 'row-examen' : ''}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {act.modo_examen && <ShieldCheck size={13} style={{ color: '#92400e', flexShrink: 0 }} />}
                      <div>
                        <div style={{ fontWeight: 500 }}>{act.titulo}</div>
                        {act.descripcion && (
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                            {act.descripcion}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td><span className={`badge badge-${act.tipo}`}>{act.tipo}</span></td>
                  <td>
                    {act.ra
                      ? <span className="badge-ra">{act.ra}</span>
                      : <span style={{ color: 'var(--text-light)', fontSize: 13 }}>—</span>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 120 }}>
                    {act.ce || <span style={{ color: 'var(--text-light)' }}>—</span>}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{act.unidades?.titulo || '—'}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {act.fecha_entrega ? format(parseISO(act.fecha_entrega), "d MMM yyyy", { locale: es }) : '—'}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{act.peso}%</td>
                  <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{act.nota_maxima}</td>
                  {isProfesor && (
                    <td>
                      <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                        {/* Modo examen toggle (Feature 2) */}
                        <button
                          className={`btn btn-sm ${act.modo_examen ? 'btn-examen-on' : 'btn-ghost'}`}
                          onClick={() => handleToggleModoExamen(act.id, !act.modo_examen)}
                          disabled={toggling === act.id}
                          title={act.modo_examen ? 'Desactivar modo examen' : 'Activar modo examen'}
                        >
                          {act.modo_examen
                            ? <ShieldCheck size={12} />
                            : <Shield size={12} />}
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(act)}
                          title="Editar"><Pencil size={13} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(act.id)}
                          title="Eliminar"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={isProfesor ? 9 : 8} className="empty-state">
                    No hay actividades
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ModalActividad
          actividad={modal === 'new' ? null : modal}
          unidades={unidades}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
