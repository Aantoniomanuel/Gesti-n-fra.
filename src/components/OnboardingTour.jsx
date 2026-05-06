// src/components/OnboardingTour.jsx
import { useState, useEffect } from 'react'
import { X, ChevronRight, ChevronLeft, BookOpen, FolderOpen, ClipboardList, BookCheck, Library, Settings, Calendar, GraduationCap, LayoutDashboard } from 'lucide-react'

const TOUR_KEY = 'gestion_fra_tour_v1'

const PASOS = [
  {
    titulo: '¡Bienvenido a la plataforma!',
    descripcion: 'Te guiamos en un recorrido rápido para que conozcas todas las funciones disponibles. Puedes saltar el tour en cualquier momento.',
    icono: <span style={{ fontSize: 40 }}>🏛️</span>,
    tipo: 'bienvenida',
  },
  {
    titulo: 'Inicio — Dashboard',
    descripcion: 'El panel de inicio te muestra un resumen del módulo: unidades, materiales, actividades y próximos eventos. Los alumnos ven también su nota media actualizada.',
    icono: <LayoutDashboard size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/dashboard',
  },
  {
    titulo: 'Unidades Didácticas',
    descripcion: 'Aquí están los 8 bloques de contenido del módulo de Gestión Financiera. El profesor puede crear, editar y ordenar las unidades. Los alumnos pueden consultarlas para orientar su estudio.',
    icono: <BookOpen size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/unidades',
  },
  {
    titulo: 'Materiales',
    descripcion: 'El profesor sube apuntes, ejercicios, exámenes y otros recursos organizados por unidad. Los alumnos pueden descargarlos en cualquier momento.',
    icono: <FolderOpen size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/materiales',
  },
  {
    titulo: 'Actividades Evaluables',
    descripcion: 'Cada actividad tiene tipo, peso en la nota final, RA y CE asignados. El profesor puede activar el Modo Examen para restringir el acceso a otros recursos durante la prueba.',
    icono: <ClipboardList size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/actividades',
    novedad: true,
    novedadTexto: 'Nuevo: asignación de RA/CE y modo examen',
  },
  {
    titulo: 'Banco de Preguntas',
    descripcion: 'Repositorio de preguntas organizado por bloque de contenido. El generador con IA crea automáticamente preguntas de opción múltiple, verdadero/falso y más para cada unidad.',
    icono: <Library size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/banco-preguntas',
    novedad: true,
    novedadTexto: 'Nuevo: generador de actividades con IA',
  },
  {
    titulo: 'Evaluación y Séneca',
    descripcion: 'El libro de calificaciones permite registrar las notas de todos los alumnos. Con un clic puedes exportar las calificaciones en formato CSV compatible con el portal Séneca.',
    icono: <BookCheck size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/evaluacion',
    novedad: true,
    novedadTexto: 'Nuevo: exportación directa a Séneca',
  },
  {
    titulo: 'Calendario',
    descripcion: 'Gestión de eventos: exámenes, entregas, clases especiales y festivos. Todos los miembros del módulo ven los próximos eventos en el Dashboard.',
    icono: <Calendar size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/calendario',
  },
  {
    titulo: 'Configuración del Curso',
    descripcion: 'El profesor puede indicar el curso escolar (2025/26…), el grupo, el centro y el módulo. Estos datos se usan en las exportaciones y cabeceras de la plataforma.',
    icono: <Settings size={36} color="#c9a84c" />,
    tipo: 'seccion',
    ruta: '/configuracion',
    novedad: true,
    novedadTexto: 'Nuevo: configuración del curso escolar',
  },
  {
    titulo: '¡Todo listo!',
    descripcion: '¡Ya conoces la plataforma! Puedes volver a ver esta guía en cualquier momento desde el menú. ¡Buen curso!',
    icono: <span style={{ fontSize: 40 }}>🎓</span>,
    tipo: 'fin',
  },
]

export function useTour() {
  const [visto, setVisto] = useState(() => {
    try { return localStorage.getItem(TOUR_KEY) === 'done' } catch { return false }
  })

  function marcarVisto() {
    try { localStorage.setItem(TOUR_KEY, 'done') } catch {}
    setVisto(true)
  }

  function reiniciar() {
    try { localStorage.removeItem(TOUR_KEY) } catch {}
    setVisto(false)
  }

  return { visto, marcarVisto, reiniciar }
}

export default function OnboardingTour({ onClose }) {
  const [paso, setPaso] = useState(0)
  const total = PASOS.length
  const actual = PASOS[paso]
  const esUltimo = paso === total - 1

  function siguiente() {
    if (esUltimo) { onClose(); return }
    setPaso(p => p + 1)
  }
  function anterior() { setPaso(p => Math.max(0, p - 1)) }

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === 'Enter') siguiente()
      if (e.key === 'ArrowLeft') anterior()
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(10,20,50,0.85)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, width: '100%', maxWidth: 480,
        boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
        overflow: 'hidden',
        animation: 'tour-in 0.25s ease-out',
      }}>
        {/* Barra de progreso */}
        <div style={{ height: 3, background: 'var(--border)', position: 'relative' }}>
          <div style={{
            position: 'absolute', inset: 0, right: 'auto',
            background: 'var(--gold)',
            width: `${((paso + 1) / total) * 100}%`,
            transition: 'width 0.3s ease',
          }} />
        </div>

        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem 0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
            Paso {paso + 1} de {total}
          </span>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', padding: 4, borderRadius: 6,
          }} title="Cerrar guía">
            <X size={16} />
          </button>
        </div>

        {/* Contenido */}
        <div style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ marginBottom: '1.25rem' }}>{actual.icono}</div>

          {actual.novedad && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: '#ede9fe', color: '#5b21b6',
              borderRadius: 20, padding: '3px 10px', fontSize: 11.5,
              fontWeight: 500, marginBottom: '0.75rem',
            }}>
              ✨ {actual.novedadTexto}
            </div>
          )}

          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 22, fontWeight: 600, marginBottom: '0.75rem', color: 'var(--navy)',
          }}>
            {actual.titulo}
          </h2>

          <p style={{ fontSize: 14.5, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            {actual.descripcion}
          </p>

          {actual.ruta && (
            <div style={{ marginTop: '0.75rem', fontSize: 12, color: 'var(--text-light)' }}>
              Ruta: <code style={{ background: 'var(--surface2)', padding: '2px 6px', borderRadius: 4 }}>
                {actual.ruta}
              </code>
            </div>
          )}
        </div>

        {/* Indicadores de paso */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, paddingBottom: '0.5rem' }}>
          {PASOS.map((_, i) => (
            <button key={i} onClick={() => setPaso(i)} style={{
              width: i === paso ? 20 : 7, height: 7,
              borderRadius: 4, border: 'none', cursor: 'pointer',
              background: i === paso ? 'var(--navy)' : 'var(--border-md)',
              transition: 'all 0.25s ease',
            }} />
          ))}
        </div>

        {/* Footer */}
        <div style={{
          padding: '1rem 1.5rem 1.5rem',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 13, color: 'var(--text-muted)', textDecoration: 'underline',
          }}>
            Saltar guía
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {paso > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={anterior}>
                <ChevronLeft size={14} /> Anterior
              </button>
            )}
            <button
              className="btn btn-primary"
              onClick={siguiente}
              style={{ minWidth: 100 }}
            >
              {esUltimo ? '¡Empezar!' : <>Siguiente <ChevronRight size={14} /></>}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tour-in {
          from { opacity: 0; transform: scale(0.94) translateY(12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
      `}</style>
    </div>
  )
}
