// src/pages/Calendario.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getEventos, createEvento, updateEvento, deleteEvento } from '../lib/supabase'
import { Plus, Pencil, Trash2, X, Calendar } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

const TIPOS = ['examen', 'entrega', 'clase', 'festivo', 'otro']

function ModalEvento({ evento, onClose, onSaved }) {
  const isEdit = !!evento
  const [form, setForm] = useState(evento || { titulo: '', descripcion: '', fecha: '', hora: '', tipo: 'clase' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true); setError('')
    const payload = { ...form, hora: form.hora || null }
    const { error } = isEdit ? await updateEvento(evento.id, payload) : await createEvento(payload)
    if (error) { setError(error.message); setLoading(false); return }
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Editar evento' : 'Nuevo evento'}</span>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-select" value={form.tipo}
                  onChange={e => setForm({ ...form, tipo: e.target.value })}>
                  {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Fecha</label>
                <input className="form-input" type="date" required value={form.fecha}
                  onChange={e => setForm({ ...form, fecha: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Hora (opcional)</label>
                <input className="form-input" type="time" value={form.hora || ''}
                  onChange={e => setForm({ ...form, hora: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea className="form-textarea" value={form.descripcion || ''}
                onChange={e => setForm({ ...form, descripcion: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Calendario() {
  const { isProfesor } = useAuth()
  const [eventos, setEventos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [filtro, setFiltro] = useState('todos')

  async function load() {
    const { data } = await getEventos()
    setEventos(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('¿Eliminar este evento?')) return
    await deleteEvento(id)
    load()
  }

  const filtered = filtro === 'todos' ? eventos : eventos.filter(e => e.tipo === filtro)

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendario</h1>
          <p className="page-sub">{eventos.length} eventos registrados</p>
        </div>
        {isProfesor && (
          <button className="btn btn-primary" onClick={() => setModal('new')}>
            <Plus size={15} /> Nuevo evento
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {['todos', ...TIPOS].map(t => (
          <span key={t} className={`chip${filtro === t ? ' active' : ''}`}
            onClick={() => setFiltro(t)}>{t}</span>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Evento</th>
                <th>Tipo</th>
                <th>Fecha</th>
                <th>Hora</th>
                {isProfesor && <th style={{ width: 100 }}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(ev => (
                <tr key={ev.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{ev.titulo}</div>
                    {ev.descripcion && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{ev.descripcion}</div>}
                  </td>
                  <td><span className={`badge badge-${ev.tipo}`}>{ev.tipo}</span></td>
                  <td style={{ fontSize: 13 }}>
                    {ev.fecha ? format(parseISO(ev.fecha), "EEEE d 'de' MMMM yyyy", { locale: es }) : '—'}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{ev.hora || '—'}</td>
                  {isProfesor && (
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(ev)}><Pencil size={13} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ev.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={isProfesor ? 5 : 4} className="empty-state">
                  <Calendar size={24} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.3 }} />
                  No hay eventos
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ModalEvento
          evento={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
