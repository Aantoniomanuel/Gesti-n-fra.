// src/pages/Configuracion.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getConfiguracion, upsertConfiguracion } from '../lib/supabase'
import { Save, Settings, HelpCircle } from 'lucide-react'
import { useTour } from '../components/OnboardingTour'
import OnboardingTour from '../components/OnboardingTour'

const CURSOS = ['2024/25', '2025/26', '2026/27', '2027/28', '2028/29']

const CAMPOS = [
  { clave: 'curso_escolar', label: 'Curso escolar',    placeholder: '2025/26',                          tipo: 'select', opciones: CURSOS },
  { clave: 'grupo',         label: 'Grupo / clase',    placeholder: '2ºA · CFGS Administración y Finanzas', tipo: 'text' },
  { clave: 'modulo',        label: 'Módulo profesional',placeholder: 'Gestión Financiera',               tipo: 'text' },
  { clave: 'centro',        label: 'Centro educativo', placeholder: 'IES Cantillana',                   tipo: 'text' },
]

export default function Configuracion() {
  const { isProfesor } = useAuth()
  const { reiniciar }  = useTour()
  const [valores,  setValores]  = useState({})
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')
  const [showTour, setShowTour] = useState(false)

  async function load() {
    const { data } = await getConfiguracion()
    const map = {}
    ;(data || []).forEach(r => { map[r.clave] = r.valor })
    setValores(map)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    for (const { clave } of CAMPOS) {
      if (valores[clave] !== undefined) {
        await upsertConfiguracion(clave, valores[clave])
      }
    }
    setMsg('Configuración guardada correctamente')
    setTimeout(() => setMsg(''), 3000)
    setSaving(false)
  }

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  if (!isProfesor) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Configuración</h1>
            <p className="page-sub">Solo el profesor puede modificar la configuración</p>
          </div>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Esta sección está reservada al profesor del módulo.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Configuración del curso</h1>
          <p className="page-sub">Ajustes generales del módulo para el curso activo</p>
        </div>
        <button className="btn btn-ghost" onClick={() => { reiniciar(); setShowTour(true) }}
          title="Ver guía de la plataforma">
          <HelpCircle size={15} /> Ver guía
        </button>
      </div>

      {msg && <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>{msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Formulario principal */}
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={17} /> Datos del módulo
          </h3>
          <form onSubmit={handleSave}>
            {CAMPOS.map(({ clave, label, placeholder, tipo, opciones }) => (
              <div className="form-group" key={clave}>
                <label className="form-label">{label}</label>
                {tipo === 'select' ? (
                  <select className="form-select" value={valores[clave] || ''}
                    onChange={e => setValores(v => ({ ...v, [clave]: e.target.value }))}>
                    {opciones.map(op => <option key={op} value={op}>{op}</option>)}
                  </select>
                ) : (
                  <input className="form-input" type="text" placeholder={placeholder}
                    value={valores[clave] || ''}
                    onChange={e => setValores(v => ({ ...v, [clave]: e.target.value }))} />
                )}
              </div>
            ))}
            <div className="modal-footer" style={{ padding: 0, paddingTop: '0.75rem', border: 'none' }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                <Save size={14} /> {saving ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </div>

        {/* Panel informativo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Resumen del curso activo */}
          <div className="card" style={{ background: 'var(--navy)', color: '#fff' }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
              Curso activo
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: 'var(--gold)', marginBottom: 4 }}>
              {valores.curso_escolar || '—'}
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 2 }}>
              {valores.modulo || '—'}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
              {valores.grupo || '—'}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 4 }}>
              {valores.centro || '—'}
            </div>
          </div>

          {/* Ayuda exportación Séneca */}
          <div className="card" style={{ borderLeft: '3px solid var(--info)' }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
              Exportación a Séneca
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
              Los datos del curso y grupo configurados aquí se incluyen automáticamente
              en el CSV de exportación de calificaciones para el portal Séneca.
              Asegúrate de que el grupo coincide con el que figura en Séneca.
            </p>
          </div>

          {/* Guía rápida */}
          <div className="card">
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <HelpCircle size={14} /> Guía de la plataforma
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 0.75rem' }}>
              ¿Quieres repasar cómo funciona la plataforma? Lanza el tour interactivo
              paso a paso.
            </p>
            <button className="btn btn-ghost btn-sm" onClick={() => { reiniciar(); setShowTour(true) }}>
              Iniciar tour
            </button>
          </div>
        </div>
      </div>

      {showTour && (
        <OnboardingTour onClose={() => setShowTour(false)} />
      )}
    </div>
  )
}
