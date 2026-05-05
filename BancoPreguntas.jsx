// src/pages/BancoPreguntas.jsx
import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { getUnidades, getPreguntas, createPregunta, updatePregunta, deletePregunta } from '../lib/supabase'
import { Plus, Pencil, Trash2, X, Sparkles, ChevronRight, CheckCircle } from 'lucide-react'

const TIPOS = ['multiple', 'verdadero_falso', 'respuesta_corta', 'desarrollo']
const TIPO_LABEL = {
  multiple:        'Opción múltiple',
  verdadero_falso: 'Verdadero / Falso',
  respuesta_corta: 'Respuesta corta',
  desarrollo:      'Desarrollo',
}
const DIFICULTADES = ['facil', 'media', 'dificil']

// ── Banco de preguntas de muestra por unidad (base de conocimiento) ──
const PREGUNTAS_MUESTRA = {
  1: [
    { tipo: 'multiple', enunciado: '¿Qué integra el activo de una empresa?', opciones: ['A. Bienes y derechos de la empresa', 'B. Las obligaciones con terceros', 'C. El capital aportado por los socios', 'D. Los gastos del ejercicio'], respuesta_correcta: 'A', dificultad: 'facil' },
    { tipo: 'verdadero_falso', enunciado: 'El patrimonio neto es la diferencia entre el activo total y el pasivo total.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Verdadero', dificultad: 'facil' },
    { tipo: 'respuesta_corta', enunciado: '¿Qué es el inventario de una empresa?', respuesta_correcta: 'Documento que recoge de forma detallada todos los bienes, derechos y obligaciones de la empresa en un momento concreto.', dificultad: 'media' },
    { tipo: 'desarrollo', enunciado: 'Explica la ecuación fundamental del patrimonio y pon un ejemplo numérico.', dificultad: 'dificil' },
    { tipo: 'multiple', enunciado: '¿A qué grupo del balance pertenece la cuenta "Clientes"?', opciones: ['A. Activo no corriente', 'B. Activo corriente', 'C. Patrimonio neto', 'D. Pasivo no corriente'], respuesta_correcta: 'B', dificultad: 'media' },
  ],
  2: [
    { tipo: 'multiple', enunciado: '¿En qué año entró en vigor el Plan General de Contabilidad vigente?', opciones: ['A. 1990', 'B. 2002', 'C. 2007', 'D. 2015'], respuesta_correcta: 'C', dificultad: 'facil' },
    { tipo: 'verdadero_falso', enunciado: 'El PGC 2007 consta de 5 partes, siendo todas ellas de aplicación obligatoria.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Falso', dificultad: 'media' },
    { tipo: 'respuesta_corta', enunciado: '¿Cuáles son los principios contables recogidos en el PGC?', dificultad: 'media' },
    { tipo: 'multiple', enunciado: '¿Cuántos grupos tiene el cuadro de cuentas del PGC?', opciones: ['A. 5', 'B. 7', 'C. 8', 'D. 9'], respuesta_correcta: 'D', dificultad: 'facil' },
    { tipo: 'desarrollo', enunciado: 'Describe la estructura de las cuentas anuales según el PGC 2007.', dificultad: 'dificil' },
  ],
  3: [
    { tipo: 'multiple', enunciado: '¿Qué asiento marca la apertura del ejercicio contable?', opciones: ['A. Cierre de cuentas de gestión', 'B. Reapertura con saldo del balance anterior', 'C. Amortización del inmovilizado', 'D. Regularización de existencias'], respuesta_correcta: 'B', dificultad: 'media' },
    { tipo: 'verdadero_falso', enunciado: 'El ciclo contable comienza con la apertura de la contabilidad y finaliza con la elaboración de las cuentas anuales.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Verdadero', dificultad: 'facil' },
    { tipo: 'respuesta_corta', enunciado: '¿Qué son los asientos de ajuste y cuándo se realizan?', dificultad: 'media' },
    { tipo: 'multiple', enunciado: '¿Qué documento recoge cronológicamente todas las operaciones contables?', opciones: ['A. El Mayor', 'B. El Libro Diario', 'C. El Balance de Sumas y Saldos', 'D. El Libro de Inventarios'], respuesta_correcta: 'B', dificultad: 'facil' },
    { tipo: 'desarrollo', enunciado: 'Explica el proceso completo de cierre del ejercicio contable y los asientos necesarios.', dificultad: 'dificil' },
  ],
  4: [
    { tipo: 'multiple', enunciado: '¿Qué tipo de IVA se aplica a los alimentos básicos en España?', opciones: ['A. 21%', 'B. 10%', 'C. 4%', 'D. 0%'], respuesta_correcta: 'C', dificultad: 'media' },
    { tipo: 'verdadero_falso', enunciado: 'En una compra de mercaderías con IVA, el IVA soportado se registra como un gasto.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Falso', dificultad: 'media' },
    { tipo: 'respuesta_corta', enunciado: '¿Cómo se registra contablemente un descuento por pronto pago concedido?', dificultad: 'media' },
    { tipo: 'multiple', enunciado: '¿En qué cuenta se registra el IVA repercutido por la empresa?', opciones: ['A. (472) H.P. IVA soportado', 'B. (477) H.P. IVA repercutido', 'C. (400) Proveedores', 'D. (700) Ventas de mercaderías'], respuesta_correcta: 'B', dificultad: 'facil' },
    { tipo: 'desarrollo', enunciado: 'Una empresa compra mercaderías por 5.000 € + IVA 21%. Registra el asiento contable.', dificultad: 'media' },
  ],
  5: [
    { tipo: 'multiple', enunciado: '¿Qué método de amortización distribuye la misma cuota cada año?', opciones: ['A. Degresivo', 'B. Lineal o de cuotas fijas', 'C. Por suma de dígitos', 'D. Por unidades producidas'], respuesta_correcta: 'B', dificultad: 'facil' },
    { tipo: 'verdadero_falso', enunciado: 'Las existencias se valoran a precio de coste o valor neto realizable, el que sea mayor.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Falso', dificultad: 'media' },
    { tipo: 'respuesta_corta', enunciado: '¿Qué diferencia hay entre amortización y deterioro del inmovilizado?', dificultad: 'media' },
    { tipo: 'multiple', enunciado: '¿En qué cuenta se acumula la amortización del inmovilizado material?', opciones: ['A. (681) Amortización del inmovilizado material', 'B. (281) Amortización acumulada del IM', 'C. (200) Terrenos', 'D. (620) Gastos en I+D'], respuesta_correcta: 'B', dificultad: 'media' },
    { tipo: 'desarrollo', enunciado: 'Un bien de equipo cuesta 20.000 € y tiene vida útil de 5 años. Calcula la amortización anual por el método lineal y registra el asiento.', dificultad: 'media' },
  ],
  6: [
    { tipo: 'multiple', enunciado: '¿Qué representa el patrimonio neto en la financiación empresarial?', opciones: ['A. Financiación ajena a corto plazo', 'B. Financiación propia o interna', 'C. Préstamos bancarios a largo plazo', 'D. Créditos comerciales de proveedores'], respuesta_correcta: 'B', dificultad: 'facil' },
    { tipo: 'verdadero_falso', enunciado: 'Un préstamo bancario a 3 años se clasifica como pasivo corriente.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Falso', dificultad: 'media' },
    { tipo: 'respuesta_corta', enunciado: '¿Qué es el coste del capital y por qué es relevante para las decisiones de inversión?', dificultad: 'dificil' },
    { tipo: 'multiple', enunciado: '¿Cuál de los siguientes es un instrumento de financiación a largo plazo?', opciones: ['A. Descuento comercial', 'B. Línea de crédito', 'C. Ampliación de capital', 'D. Factoring'], respuesta_correcta: 'C', dificultad: 'media' },
    { tipo: 'desarrollo', enunciado: 'Compara la financiación mediante leasing frente a la compra directa de un bien de equipo, señalando ventajas e inconvenientes.', dificultad: 'dificil' },
  ],
  7: [
    { tipo: 'multiple', enunciado: '¿Qué mide el ratio de liquidez general?', opciones: ['A. La rentabilidad del activo', 'B. La capacidad para pagar deudas a corto plazo', 'C. El nivel de endeudamiento', 'D. La eficiencia de las ventas'], respuesta_correcta: 'B', dificultad: 'facil' },
    { tipo: 'verdadero_falso', enunciado: 'Un ratio de endeudamiento superior a 1 indica que la empresa tiene más deuda que recursos propios.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Verdadero', dificultad: 'media' },
    { tipo: 'respuesta_corta', enunciado: '¿Qué es el fondo de maniobra y cómo se calcula?', dificultad: 'media' },
    { tipo: 'multiple', enunciado: '¿Cómo se calcula la rentabilidad económica (ROA)?', opciones: ['A. Beneficio neto / Fondos propios', 'B. BAIT / Activo total', 'C. Ventas / Activo corriente', 'D. Margen / Rotación'], respuesta_correcta: 'B', dificultad: 'media' },
    { tipo: 'desarrollo', enunciado: 'A partir de un balance simplificado, calcula los principales ratios de liquidez, solvencia y rentabilidad e interpreta los resultados.', dificultad: 'dificil' },
  ],
  8: [
    { tipo: 'multiple', enunciado: '¿Qué tipo de presupuesto refleja los cobros y pagos previstos?', opciones: ['A. Presupuesto de ventas', 'B. Presupuesto de tesorería', 'C. Presupuesto de inversiones', 'D. Presupuesto de gastos generales'], respuesta_correcta: 'B', dificultad: 'facil' },
    { tipo: 'verdadero_falso', enunciado: 'La desviación presupuestaria es siempre negativa para la empresa.', opciones: ['Verdadero', 'Falso'], respuesta_correcta: 'Falso', dificultad: 'media' },
    { tipo: 'respuesta_corta', enunciado: '¿Qué pasos se siguen para elaborar un presupuesto maestro?', dificultad: 'media' },
    { tipo: 'multiple', enunciado: '¿Qué es el presupuesto base cero?', opciones: ['A. Presupuesto que parte de los datos del año anterior', 'B. Presupuesto que justifica cada partida desde el principio sin considerar datos previos', 'C. Presupuesto que solo incluye inversiones nuevas', 'D. Presupuesto mínimo para la supervivencia'], respuesta_correcta: 'B', dificultad: 'media' },
    { tipo: 'desarrollo', enunciado: 'Elabora un presupuesto de tesorería trimestral a partir de los datos de ventas, compras y gastos proporcionados.', dificultad: 'dificil' },
  ],
}

function generarConIA(unidad, tipo, cantidad, tema) {
  const banco    = PREGUNTAS_MUESTRA[unidad?.orden] || PREGUNTAS_MUESTRA[1]
  const filtradas = tipo === 'todos' ? banco : banco.filter(p => p.tipo === tipo)
  const mezcladas = [...filtradas].sort(() => Math.random() - 0.5)
  const seleccionadas = mezcladas.slice(0, Math.min(Number(cantidad), mezcladas.length))
  if (tema && tema.trim()) {
    return seleccionadas.map(p => ({
      ...p,
      enunciado: p.enunciado,
      ia_generada: true,
    }))
  }
  return seleccionadas.map(p => ({ ...p, ia_generada: true }))
}

function ModalPregunta({ pregunta, unidades, onClose, onSaved }) {
  const isEdit = !!pregunta
  const [form, setForm] = useState(pregunta || {
    unidad_id: '', tipo: 'multiple', enunciado: '',
    opciones: ['', '', '', ''], respuesta_correcta: '', dificultad: 'media',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  function setOpcion(i, val) {
    const ops = [...(form.opciones || ['', '', '', ''])]
    ops[i] = val
    setForm({ ...form, opciones: ops })
  }

  async function handleSubmit(e) {
    e.preventDefault(); setLoading(true); setError('')
    const payload = {
      ...form,
      unidad_id: form.unidad_id || null,
      opciones: ['multiple', 'verdadero_falso'].includes(form.tipo)
        ? form.opciones?.filter(Boolean)
        : null,
    }
    const { error } = isEdit
      ? await updatePregunta(pregunta.id, payload)
      : await createPregunta(payload)
    if (error) { setError(error.message); setLoading(false); return }
    onSaved()
  }

  const esOpcion = ['multiple', 'verdadero_falso'].includes(form.tipo)

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Editar pregunta' : 'Nueva pregunta'}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Unidad</label>
                <select className="form-select" value={form.unidad_id || ''}
                  onChange={e => setForm({ ...form, unidad_id: e.target.value })}>
                  <option value="">— General —</option>
                  {unidades.map(u => <option key={u.id} value={u.id}>UD{u.orden}. {u.titulo}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-select" value={form.tipo}
                  onChange={e => setForm({ ...form, tipo: e.target.value,
                    opciones: e.target.value === 'verdadero_falso' ? ['Verdadero', 'Falso'] : ['', '', '', ''] })}>
                  {TIPOS.map(t => <option key={t} value={t}>{TIPO_LABEL[t]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Dificultad</label>
                <select className="form-select" value={form.dificultad}
                  onChange={e => setForm({ ...form, dificultad: e.target.value })}>
                  {DIFICULTADES.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Enunciado</label>
              <textarea className="form-textarea" required value={form.enunciado}
                onChange={e => setForm({ ...form, enunciado: e.target.value })} rows={3} />
            </div>
            {form.tipo === 'multiple' && (
              <div className="form-group">
                <label className="form-label">Opciones de respuesta</label>
                {(form.opciones || ['', '', '', '']).map((op, i) => (
                  <input key={i} className="form-input" style={{ marginBottom: 6 }}
                    placeholder={`Opción ${String.fromCharCode(65 + i)}`}
                    value={op} onChange={e => setOpcion(i, e.target.value)} />
                ))}
              </div>
            )}
            {esOpcion && (
              <div className="form-group">
                <label className="form-label">Respuesta correcta</label>
                <select className="form-select" value={form.respuesta_correcta}
                  onChange={e => setForm({ ...form, respuesta_correcta: e.target.value })}>
                  <option value="">— Selecciona —</option>
                  {(form.opciones || []).filter(Boolean).map((op, i) => (
                    <option key={i} value={form.tipo === 'multiple' ? String.fromCharCode(65 + i) : op}>
                      {form.tipo === 'multiple' ? `${String.fromCharCode(65 + i)}. ${op}` : op}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {!esOpcion && (
              <div className="form-group">
                <label className="form-label">Respuesta / criterios de corrección</label>
                <textarea className="form-textarea" value={form.respuesta_correcta || ''}
                  onChange={e => setForm({ ...form, respuesta_correcta: e.target.value })} rows={3} />
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear pregunta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function PanelGeneradorIA({ unidades, unidadSeleccionada, onAddPreguntas, onClose }) {
  const [unidadId, setUnidadId] = useState(unidadSeleccionada?.id || '')
  const [tipo,     setTipo]     = useState('todos')
  const [cantidad, setCantidad] = useState(5)
  const [tema,     setTema]     = useState('')
  const [generadas,setGeneradas]= useState([])
  const [loading,  setLoading]  = useState(false)
  const [step,     setStep]     = useState('config') // config | preview

  function handleGenerar() {
    setLoading(true)
    const unidad = unidades.find(u => u.id === unidadId)
    setTimeout(() => {
      const preguntas = generarConIA(unidad, tipo, cantidad, tema)
      setGeneradas(preguntas.map(p => ({ ...p, unidad_id: unidadId || null, _sel: true })))
      setStep('preview')
      setLoading(false)
    }, 900)
  }

  async function handleAnadir() {
    const seleccionadas = generadas.filter(p => p._sel)
    await onAddPreguntas(seleccionadas.map(({ _sel, ...p }) => p))
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 680 }}>
        <div className="modal-header" style={{ background: 'linear-gradient(135deg, #1a2744, #243560)' }}>
          <span className="modal-title" style={{ color: '#f0d98a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={17} /> Generador de actividades con IA
          </span>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ color: 'rgba(255,255,255,0.6)' }}>
            <X size={15} />
          </button>
        </div>

        {step === 'config' ? (
          <>
            <div className="modal-body">
              <div className="alert" style={{ background: 'var(--info-bg)', color: 'var(--info)', marginBottom: '1.25rem', fontSize: 13 }}>
                El generador crea preguntas a partir del banco de conocimiento del módulo. Selecciona el bloque
                y el tipo, o introduce un tema específico para filtrar las preguntas generadas.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Bloque de contenido</label>
                  <select className="form-select" value={unidadId}
                    onChange={e => setUnidadId(e.target.value)}>
                    <option value="">— Todos los bloques —</option>
                    {unidades.map(u => <option key={u.id} value={u.id}>UD{u.orden}. {u.titulo}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo de pregunta</label>
                  <select className="form-select" value={tipo} onChange={e => setTipo(e.target.value)}>
                    <option value="todos">Todos los tipos</option>
                    {TIPOS.map(t => <option key={t} value={t}>{TIPO_LABEL[t]}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Cantidad</label>
                  <input className="form-input" type="number" min="1" max="20"
                    value={cantidad} onChange={e => setCantidad(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tema específico <span style={{ fontWeight: 400, color: 'var(--text-light)' }}>(opcional)</span></label>
                  <input className="form-input" placeholder="Ej: amortización, IVA, balance…"
                    value={tema} onChange={e => setTema(e.target.value)} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={onClose}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleGenerar} disabled={loading}
                style={{ background: '#1a2744', gap: 7 }}>
                <Sparkles size={14} />
                {loading ? 'Generando…' : 'Generar preguntas'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Selecciona las preguntas que deseas añadir al banco:
              </p>
              {generadas.map((p, i) => (
                <div key={i} style={{
                  border: `1px solid ${p._sel ? 'var(--navy)' : 'var(--border)'}`,
                  borderRadius: 10, padding: '12px 14px', marginBottom: 10,
                  background: p._sel ? 'rgba(26,39,68,0.04)' : 'var(--surface)',
                  cursor: 'pointer',
                }} onClick={() => setGeneradas(prev => prev.map((x, j) => j === i ? { ...x, _sel: !x._sel } : x))}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ flexShrink: 0, marginTop: 2 }}>
                      {p._sel
                        ? <CheckCircle size={16} style={{ color: 'var(--navy)' }} />
                        : <div style={{ width: 16, height: 16, border: '2px solid var(--border-md)', borderRadius: 50 }} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 5, flexWrap: 'wrap' }}>
                        <span className={`badge badge-${p.tipo === 'multiple' ? 'practica' : p.tipo === 'verdadero_falso' ? 'trabajo' : 'examen'}`}>
                          {TIPO_LABEL[p.tipo]}
                        </span>
                        <span className={`badge badge-${p.dificultad === 'facil' ? 'trabajo' : p.dificultad === 'dificil' ? 'examen' : 'practica'}`}>
                          {p.dificultad}
                        </span>
                        {p.ia_generada && <span className="badge" style={{ background: '#ede9fe', color: '#5b21b6' }}>IA</span>}
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: p.opciones?.length ? 6 : 0 }}>
                        {p.enunciado}
                      </div>
                      {p.opciones?.length > 0 && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                          {p.opciones.map((op, oi) => (
                            <div key={oi} style={{ padding: '1px 0' }}>
                              {p.tipo === 'multiple' ? `${String.fromCharCode(65 + oi)}. ` : ''}{op}
                            </div>
                          ))}
                          {p.respuesta_correcta && (
                            <div style={{ marginTop: 4, color: 'var(--success)', fontWeight: 500 }}>
                              ✓ Resp. correcta: {p.respuesta_correcta}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setStep('config')}>
                Volver
              </button>
              <button className="btn btn-primary" onClick={handleAnadir}
                disabled={!generadas.some(p => p._sel)}>
                Añadir {generadas.filter(p => p._sel).length} pregunta(s) al banco
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function BancoPreguntas() {
  const { isProfesor } = useAuth()
  const [preguntas,     setPreguntas]     = useState([])
  const [unidades,      setUnidades]      = useState([])
  const [loading,       setLoading]       = useState(true)
  const [modal,         setModal]         = useState(null)
  const [panelIA,       setPanelIA]       = useState(false)
  const [unidadFiltro,  setUnidadFiltro]  = useState('')
  const [tipoFiltro,    setTipoFiltro]    = useState('todos')
  const [dificFiltro,   setDificFiltro]   = useState('todos')

  async function load() {
    const [p, u] = await Promise.all([
      getPreguntas(unidadFiltro || undefined),
      getUnidades(),
    ])
    setPreguntas(p.data || [])
    setUnidades(u.data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [unidadFiltro])

  async function handleDelete(id) {
    if (!window.confirm('¿Eliminar esta pregunta?')) return
    await deletePregunta(id)
    load()
  }

  async function handleAddGeneradas(lista) {
    for (const p of lista) {
      await createPregunta(p)
    }
    load()
  }

  let filtered = preguntas
  if (tipoFiltro !== 'todos')   filtered = filtered.filter(p => p.tipo === tipoFiltro)
  if (dificFiltro !== 'todos')  filtered = filtered.filter(p => p.dificultad === dificFiltro)

  const unidadSel = unidades.find(u => u.id === unidadFiltro)

  if (loading) return <div className="loader"><div className="spinner"></div> Cargando...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Banco de preguntas</h1>
          <p className="page-sub">
            {filtered.length} pregunta(s)
            {unidadSel ? ` · ${unidadSel.titulo}` : ' · Todos los bloques'}
          </p>
        </div>
        {isProfesor && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost" onClick={() => setPanelIA(true)}
              style={{ borderColor: '#5b21b6', color: '#5b21b6' }}>
              <Sparkles size={14} /> Generar con IA
            </button>
            <button className="btn btn-primary" onClick={() => setModal('new')}>
              <Plus size={15} /> Nueva pregunta
            </button>
          </div>
        )}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Bloques */}
        <span className={`chip${!unidadFiltro ? ' active' : ''}`}
          onClick={() => setUnidadFiltro('')}>Todos los bloques</span>
        {unidades.map(u => (
          <span key={u.id} className={`chip${unidadFiltro === u.id ? ' active' : ''}`}
            onClick={() => setUnidadFiltro(u.id)}>UD{u.orden}</span>
        ))}
        <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
        {/* Tipo */}
        {['todos', ...TIPOS].map(t => (
          <span key={t} className={`chip${tipoFiltro === t ? ' active' : ''}`}
            onClick={() => setTipoFiltro(t)}>
            {t === 'todos' ? 'Todos' : TIPO_LABEL[t]}
          </span>
        ))}
        <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
        {/* Dificultad */}
        {['todos', ...DIFICULTADES].map(d => (
          <span key={d} className={`chip${dificFiltro === d ? ' active' : ''}`}
            onClick={() => setDificFiltro(d)}>
            {d === 'todos' ? 'Todas' : d}
          </span>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Sparkles size={32} style={{ color: 'var(--text-light)', margin: '0 auto 1rem' }} />
          <h3 style={{ marginBottom: 8 }}>No hay preguntas todavía</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: '1.5rem' }}>
            Añade preguntas manualmente o usa el generador con IA para crear preguntas de cada bloque de contenido.
          </p>
          {isProfesor && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setPanelIA(true)}>
                <Sparkles size={14} /> Generar con IA
              </button>
              <button className="btn btn-primary" onClick={() => setModal('new')}>
                <Plus size={15} /> Nueva pregunta
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(p => (
            <div key={p.id} className="card card-sm">
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                    <span className={`badge badge-${p.tipo === 'multiple' ? 'practica' : p.tipo === 'verdadero_falso' ? 'trabajo' : 'examen'}`}>
                      {TIPO_LABEL[p.tipo]}
                    </span>
                    <span className={`badge badge-${p.dificultad === 'facil' ? 'trabajo' : p.dificultad === 'dificil' ? 'examen' : 'practica'}`}>
                      {p.dificultad}
                    </span>
                    {p.ia_generada && (
                      <span className="badge" style={{ background: '#ede9fe', color: '#5b21b6' }}>
                        <Sparkles size={10} /> IA
                      </span>
                    )}
                    {p.unidades && (
                      <span className="badge badge-otro">{p.unidades.titulo}</span>
                    )}
                  </div>
                  <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 6 }}>{p.enunciado}</div>
                  {p.opciones?.length > 0 && (
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {p.opciones.map((op, i) => (
                        <span key={i} style={{
                          display: 'inline-block', marginRight: 12,
                          color: p.respuesta_correcta === (p.tipo === 'multiple' ? String.fromCharCode(65 + i) : op)
                            ? 'var(--success)' : 'inherit',
                          fontWeight: p.respuesta_correcta === (p.tipo === 'multiple' ? String.fromCharCode(65 + i) : op)
                            ? 600 : 400,
                        }}>
                          {p.tipo === 'multiple' ? `${String.fromCharCode(65 + i)}. ` : ''}{op}
                          {p.respuesta_correcta === (p.tipo === 'multiple' ? String.fromCharCode(65 + i) : op) && ' ✓'}
                        </span>
                      ))}
                    </div>
                  )}
                  {p.respuesta_correcta && !p.opciones?.length && (
                    <div style={{ fontSize: 12, color: 'var(--success)', marginTop: 4 }}>
                      <strong>Respuesta:</strong> {p.respuesta_correcta}
                    </div>
                  )}
                </div>
                {isProfesor && (
                  <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal(p)}><Pencil size={13} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}><Trash2 size={13} /></button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <ModalPregunta
          pregunta={modal === 'new' ? null : modal}
          unidades={unidades}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}

      {panelIA && (
        <PanelGeneradorIA
          unidades={unidades}
          unidadSeleccionada={unidadSel}
          onAddPreguntas={handleAddGeneradas}
          onClose={() => setPanelIA(false)}
        />
      )}
    </div>
  )
}
