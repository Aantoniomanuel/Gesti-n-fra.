// src/pages/Actividades.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getActividades, getUnidades, createActividad, updateActividad, deleteActividad } from '../lib/supabase'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

const TIPOS = ['examen', 'practica', 'trabajo', 'participacion']

function ModalActividad({ actividad, unidades, onClose, onSaved }) {
  const isEdit = !!actividad
  const [form, setForm] = useState(actividad || {
    titulo: '', descripcion: '', tipo: 'examen', unidad_id: '',
    fecha_entrega: '', peso: '', nota_maxima: 10
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true); setError('')
    const payload = { ...form, unidad_id: form.unidad_id || null, fecha_entrega: form.fecha_entrega || null }
    const { error } = isEdit
      ? await updateActividad(actividad.id, payload)
      : await createActividad(payload)
    if (error) { setError(error.message); setLoading(false); return }
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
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
  const [unidades, setUnidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [filtroTipo, setFiltroTipo] = useState('todos')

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

  const filtered = filtroTipo === 'todos' ? actividades : actividades.filter(a => a.tipo === filtroTipo)

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  const pesoTotal = actividades.reduce((s, a) => s + Number(a.peso || 0), 0)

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
        {isProfesor && (
          <button className="btn btn-primary" onClick={() => setModal('new')}>
            <Plus size={15} /> Nueva actividad
          </button>
        )}
      </div>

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
                <th>Unidad</th>
                <th>Fecha</th>
                <th style={{ textAlign: 'center' }}>Peso</th>
                <th style={{ textAlign: 'center' }}>Nota máx.</th>
                {isProfesor && <th style={{ width: 100 }}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(act => (
                <tr key={act.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{act.titulo}</div>
                    {act.descripcion && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{act.descripcion}</div>}
                  </td>
                  <td><span className={`badge badge-${act.tipo}`}>{act.tipo}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{act.unidades?.titulo || '—'}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {act.fecha_entrega ? format(parseISO(act.fecha_entrega), "d MMM yyyy", { locale: es }) : '—'}
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{act.peso}%</td>
                  <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{act.nota_maxima}</td>
                  {isProfesor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(act)}><Pencil size={13} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(act.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={isProfesor ? 7 : 6} className="empty-state">No hay actividades</td></tr>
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
