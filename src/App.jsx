// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { useState, useEffect } from 'react'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Unidades from './pages/Unidades'
import Materiales from './pages/Materiales'
import Actividades from './pages/Actividades'
import Evaluacion from './pages/Evaluacion'
import MisNotas from './pages/MisNotas'
import Calendario from './pages/Calendario'
import Alumnos from './pages/Alumnos'
import BancoPreguntas from './pages/BancoPreguntas'
import Configuracion from './pages/Configuracion'
import OnboardingTour, { useTour } from './components/OnboardingTour'
import './styles/global.css'

function AppRoutes() {
  const { user, loading } = useAuth()
  const { visto, marcarVisto } = useTour()
  const [showTour, setShowTour] = useState(false)

  useEffect(() => {
    if (user && !visto) {
      const t = setTimeout(() => setShowTour(true), 800)
      return () => clearTimeout(t)
    }
  }, [user, visto])

  function handleTourClose() {
    marcarVisto()
    setShowTour(false)
  }

  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', background: '#1a2744', flexDirection: 'column', gap: 16,
    }}>
      <div style={{
        width: 48, height: 48, background: '#c9a84c', borderRadius: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path d="M4 20 L14 6 L24 20" stroke="#1a2744" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M8 20 L14 12 L20 20" stroke="#1a2744" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="14" cy="22" r="2" fill="#1a2744"/>
        </svg>
      </div>
      <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>Cargando plataforma…</div>
    </div>
  )

  if (!user) return <Login />

  return (
    <>
      <Layout>
        <Routes>
          <Route path="/dashboard"      element={<Dashboard />} />
          <Route path="/unidades"       element={<Unidades />} />
          <Route path="/materiales"     element={<Materiales />} />
          <Route path="/actividades"    element={<Actividades />} />
          <Route path="/evaluacion"     element={<Evaluacion />} />
          <Route path="/mis-notas"      element={<MisNotas />} />
          <Route path="/calendario"     element={<Calendario />} />
          <Route path="/alumnos"        element={<Alumnos />} />
          <Route path="/banco-preguntas"element={<BancoPreguntas />} />
          <Route path="/configuracion"  element={<Configuracion />} />
          <Route path="*"              element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Layout>

      {showTour && <OnboardingTour onClose={handleTourClose} />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
