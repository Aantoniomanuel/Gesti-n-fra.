// src/pages/Unidades.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUnidades, createUnidad, updateUnidad, deleteUnidad } from '../lib/supabase'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

function ModalUnidad({ unidad, onClose, onSaved }) {
  const [form, setForm] = useState(unidad || { orden: '', titulo: '', descripcion: '', horas: 20 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const isEdit = !!unidad

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true); setError('')
    const { error } = isEdit
      ? await updateUnidad(unidad.id, form)
      : await createUnidad(form)
    if (error) { setError(error.message); setLoading(false); return }
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Editar unidad' : 'Nueva unidad'}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Orden</label>
                <input className="form-input" type="number" required min="1"
                  value={form.orden} onChange={e => setForm({ ...form, orden: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Título</label>
                <input className="form-input" type="text" required
                  value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea className="form-textarea" rows={3}
                value={form.descripcion || ''} onChange={e => setForm({ ...form, descripcion: e.target.value })} />
            </div>
            <div className="form-group" style={{ maxWidth: 120 }}>
              <label className="form-label">Horas</label>
              <input className="form-input" type="number" required min="1"
                value={form.horas} onChange={e => setForm({ ...form, horas: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear unidad'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Unidades() {
  const { isProfesor } = useAuth()
  const [unidades, setUnidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'new' | unidad obj

  async function load() {
    const { data } = await getUnidades()
    setUnidades(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('¿Eliminar esta unidad? Se perderán sus materiales y actividades asociadas.')) return
    await deleteUnidad(id)
    load()
  }

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Unidades didácticas</h1>
          <p className="page-sub">Programa del módulo de Gestión Financiera</p>
        </div>
        {isProfesor && (
          <button className="btn btn-primary" onClick={() => setModal('new')}>
            <Plus size={15} /> Nueva unidad
          </button>
        )}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th style={{ width: 50 }}>#</th>
                <th>Título</th>
                <th>Descripción</th>
                <th style={{ width: 80 }}>Horas</th>
                {isProfesor && <th style={{ width: 100 }}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {unidades.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{
                      width: 28, height: 28, borderRadius: 7, background: 'var(--navy)',
                      color: '#f0d98a', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 600, fontFamily: "'Playfair Display', serif"
                    }}>{u.orden}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{u.titulo}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{u.descripcion || '—'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 500 }}>{u.horas}h</td>
                  {isProfesor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(u)} title="Editar">
                          <Pencil size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)} title="Eliminar">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {unidades.length === 0 && (
                <tr><td colSpan={isProfesor ? 5 : 4} className="empty-state">No hay unidades creadas</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ModalUnidad
          unidad={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
