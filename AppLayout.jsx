// src/components/Layout.jsx
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  LayoutDashboard, BookOpen, FolderOpen, ClipboardList, BookCheck,
  GraduationCap, Calendar, Users, Settings, LogOut, Library, HelpCircle
} from 'lucide-react'

const NAV_GENERAL = [
  { to: '/dashboard',      icon: LayoutDashboard, label: 'Inicio' },
  { to: '/unidades',       icon: BookOpen,        label: 'Unidades didácticas' },
  { to: '/materiales',     icon: FolderOpen,      label: 'Materiales' },
  { to: '/actividades',    icon: ClipboardList,   label: 'Actividades' },
  { to: '/banco-preguntas',icon: Library,         label: 'Banco de preguntas' },
  { to: '/calendario',     icon: Calendar,        label: 'Calendario' },
]

const NAV_PROFESOR = [
  { to: '/evaluacion',    icon: BookCheck,     label: 'Calificaciones' },
  { to: '/alumnos',       icon: Users,         label: 'Alumnos' },
  { to: '/configuracion', icon: Settings,      label: 'Configuración' },
]

const NAV_ALUMNO = [
  { to: '/mis-notas', icon: GraduationCap, label: 'Mis notas' },
]

export default function Layout({ children }) {
  const { profile, isProfesor, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const initials = profile
    ? `${profile.nombre?.[0] ?? ''}${profile.apellidos?.[0] ?? ''}`.toUpperCase()
    : '?'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
              <path d="M4 20 L14 6 L24 20" stroke="#1a2744" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 20 L14 12 L20 20" stroke="#1a2744" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="14" cy="22" r="2" fill="#1a2744"/>
            </svg>
          </div>
          <div className="sidebar-title">Gestión Financiera</div>
          <div className="sidebar-sub">IES Cantillana · CFGS</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1 }}>
          <div className="sidebar-section">General</div>
          {NAV_GENERAL.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Icon size={16} />{label}
            </NavLink>
          ))}

          {isProfesor ? (
            <>
              <div className="sidebar-section" style={{ marginTop: '0.75rem' }}>Profesor</div>
              {NAV_PROFESOR.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                  <Icon size={16} />{label}
                </NavLink>
              ))}
            </>
          ) : (
            <>
              <div className="sidebar-section" style={{ marginTop: '0.75rem' }}>Alumno</div>
              {NAV_ALUMNO.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                  <Icon size={16} />{label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="user-name">{profile?.nombre} {profile?.apellidos}</div>
              <div className="user-role">{isProfesor ? 'Profesor' : 'Alumno'}</div>
            </div>
          </div>
          <button className="nav-item" onClick={handleLogout}
            style={{ color: 'rgba(255,255,255,0.4)', marginTop: 4, cursor: 'pointer' }}>
            <LogOut size={14} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  )
}
