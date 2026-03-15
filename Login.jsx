// src/pages/Materiales.jsx
import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getMateriales, getUnidades, uploadMaterial, deleteMaterial } from '../lib/supabase'
import { Upload, Download, Trash2, X, FileText } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

const TIPOS = ['apunte', 'ejercicio', 'examen', 'video', 'normativa', 'plantilla', 'otro']

function ModalSubir({ unidades, onClose, onSaved, profesorId }) {
  const [form, setForm] = useState({ titulo: '', tipo: 'apunte', unidad_id: '', descripcion: '' })
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) { setError('Selecciona un archivo'); return }
    setLoading(true); setError('')
    try {
      await uploadMaterial(file, form.unidad_id || null, form.titulo, form.tipo, profesorId)
      onSaved()
    } catch (err) {
      setError(err.message || 'Error al subir el archivo')
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">Subir material</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="form-group">
              <label className="form-label">Título del material</label>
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
                <label className="form-label">Unidad (opcional)</label>
                <select className="form-select" value={form.unidad_id}
                  onChange={e => setForm({ ...form, unidad_id: e.target.value })}>
                  <option value="">— General —</option>
                  {unidades.map(u => <option key={u.id} value={u.id}>UD{u.orden}. {u.titulo}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Archivo</label>
              <input type="file" ref={inputRef} onChange={e => setFile(e.target.files[0])} />
              <div className="file-drop" onClick={() => inputRef.current.click()}>
                {file
                  ? <><FileText size={18} style={{ margin: '0 auto 8px', display: 'block' }} />{file.name}</>
                  : <><Upload size={18} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />Haz clic o arrastra el archivo aquí</>
                }
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Subiendo…' : 'Subir material'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Materiales() {
  const { isProfesor, profile } = useAuth()
  const [materiales, setMateriales] = useState([])
  const [unidades, setUnidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtroTipo, setFiltroTipo] = useState('todos')
  const [filtroUnidad, setFiltroUnidad] = useState('todas')
  const [modal, setModal] = useState(false)

  async function load() {
    const [m, u] = await Promise.all([getMateriales(), getUnidades()])
    setMateriales(m.data || [])
    setUnidades(u.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id, url) {
    if (!window.confirm('¿Eliminar este material?')) return
    await deleteMaterial(id, url)
    load()
  }

  const filtered = materiales.filter(m => {
    const okTipo = filtroTipo === 'todos' || m.tipo === filtroTipo
    const okUnidad = filtroUnidad === 'todas' || m.unidad_id === filtroUnidad
    return okTipo && okUnidad
  })

  const formatSize = (b) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Materiales</h1>
          <p className="page-sub">{materiales.length} archivos disponibles</p>
        </div>
        {isProfesor && (
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Upload size={15} /> Subir material
          </button>
        )}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <span
          className={`chip${filtroTipo === 'todos' ? ' active' : ''}`}
          onClick={() => setFiltroTipo('todos')}
        >Todos</span>
        {TIPOS.map(t => (
          <span
            key={t}
            className={`chip${filtroTipo === t ? ' active' : ''}`}
            onClick={() => setFiltroTipo(t)}
          >{t}</span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <span className={`chip${filtroUnidad === 'todas' ? ' active' : ''}`} onClick={() => setFiltroUnidad('todas')}>
          Todas las unidades
        </span>
        {unidades.map(u => (
          <span
            key={u.id}
            className={`chip${filtroUnidad === u.id ? ' active' : ''}`}
            onClick={() => setFiltroUnidad(u.id)}
          >UD{u.orden}</span>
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
                <th>Tamaño</th>
                <th>Fecha</th>
                <th style={{ width: 100 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(mat => (
                <tr key={mat.id}>
                  <td style={{ fontWeight: 500 }}>{mat.titulo}</td>
                  <td><span className={`badge badge-${mat.tipo}`}>{mat.tipo}</span></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {mat.unidades?.titulo ? `UD${mat.unidades?.orden ?? ''} ${mat.unidades.titulo}` : '—'}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {mat.archivo_size ? formatSize(mat.archivo_size) : '—'}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {format(parseISO(mat.created_at), "d MMM yyyy", { locale: es })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {mat.archivo_url && (
                        <a href={mat.archivo_url} target="_blank" rel="noreferrer"
                          className="btn btn-ghost btn-sm" title="Descargar">
                          <Download size={13} />
                        </a>
                      )}
                      {isProfesor && (
                        <button className="btn btn-danger btn-sm" title="Eliminar"
                          onClick={() => handleDelete(mat.id, mat.archivo_url)}>
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="empty-state">No hay materiales con estos filtros</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ModalSubir
          unidades={unidades}
          profesorId={profile?.id}
          onClose={() => setModal(false)}
          onSaved={() => { setModal(false); load() }}
        />
      )}
    </div>
  )
}
