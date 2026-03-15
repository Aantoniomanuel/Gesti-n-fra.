// src/pages/Alumnos.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getAlumnos, createProfile } from '../lib/supabase'
import { supabase } from '../lib/supabase'
import { Plus, X, Users } from 'lucide-react'

function ModalAlumno({ onClose, onSaved }) {
  const [form, setForm] = useState({ nombre: '', apellidos: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true); setError('')
    const { data, error: signUpError } = await supabase.auth.admin
      ? supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: { data: { nombre: form.nombre, apellidos: form.apellidos, role: 'alumno' } }
        })
      : { error: { message: 'Solo disponible con permisos de administrador' } }

    if (signUpError) { setError(signUpError.message); setLoading(false); return }
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">Registrar alumno</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="alert" style={{ background: 'var(--info-bg)', color: 'var(--info)', marginBottom: '1rem', fontSize: 13 }}>
              El alumno recibirá un correo de confirmación. También puedes añadirlos directamente desde el panel de Supabase → Authentication → Users.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nombre</label>
                <input className="form-input" required value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Apellidos</label>
                <input className="form-input" required value={form.apellidos}
                  onChange={e => setForm({ ...form, apellidos: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña provisional</label>
              <input className="form-input" type="password" required minLength={8} value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Registrando…' : 'Registrar alumno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Alumnos() {
  const { isProfesor } = useAuth()
  const [alumnos, setAlumnos] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)

  async function load() {
    const { data } = await getAlumnos()
    setAlumnos(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  if (!isProfesor) return null
  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  const initials = (a) => `${a.nombre?.[0] ?? ''}${a.apellidos?.[0] ?? ''}`.toUpperCase()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Alumnos</h1>
          <p className="page-sub">{alumnos.length} alumnos matriculados</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          <Plus size={15} /> Registrar alumno
        </button>
      </div>

      {alumnos.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Users size={32} style={{ color: 'var(--text-light)', margin: '0 auto 1rem' }} />
          <h3 style={{ marginBottom: 8 }}>No hay alumnos registrados</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: '1.5rem' }}>
            Añade alumnos desde aquí o directamente desde el panel de Supabase.
          </p>
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            <Plus size={15} /> Registrar primer alumno
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {alumnos.map(al => (
            <div key={al.id} className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="avatar avatar-lg">{initials(al)}</div>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{al.apellidos}, {al.nombre}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{al.email}</div>
                <span className="badge badge-alumno" style={{ marginTop: 6 }}>alumno</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <ModalAlumno
          onClose={() => setModal(false)}
          onSaved={() => { setModal(false); load() }}
        />
      )}
    </div>
  )
}
