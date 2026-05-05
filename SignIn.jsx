// src/pages/Login.jsx
import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--navy)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem', fontFamily: "'DM Sans', sans-serif"
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: 56, height: 56, background: '#c9a84c', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem'
          }}>
            <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
              <path d="M4 20 L14 6 L24 20" stroke="#1a2744" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 20 L14 12 L20 20" stroke="#1a2744" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="14" cy="22" r="2" fill="#1a2744"/>
            </svg>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", color: '#fff', fontSize: 24, marginBottom: 6 }}>
            Gestión Financiera
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>IES Cantillana · CFGS Administración y Finanzas</p>
        </div>

        {/* Card */}
        <div style={{
          background: '#fff', borderRadius: 16, padding: '2rem',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, marginBottom: '1.5rem' }}>
            Acceder a la plataforma
          </h2>

          {error && (
            <div style={{
              background: '#fee2e2', color: '#b91c1c', padding: '10px 14px',
              borderRadius: 8, fontSize: 13, marginBottom: '1rem'
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Correo electrónico
              </label>
              <input
                type="email" required value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="nombre@iescanillana.es"
                style={{
                  width: '100%', padding: '10px 12px', border: '1px solid rgba(26,39,68,0.18)',
                  borderRadius: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 14,
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Contraseña
              </label>
              <input
                type="password" required value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%', padding: '10px 12px', border: '1px solid rgba(26,39,68,0.18)',
                  borderRadius: 8, fontFamily: "'DM Sans', sans-serif", fontSize: 14,
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '11px', background: '#1a2744', color: '#fff',
                border: 'none', borderRadius: 8, fontFamily: "'DM Sans', sans-serif",
                fontSize: 14, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1
              }}
            >
              {loading ? 'Accediendo…' : 'Entrar'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>
          Plataforma educativa · Módulo profesional
        </p>
      </div>
    </div>
  )
}
