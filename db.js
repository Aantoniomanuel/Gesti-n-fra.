// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL      = process.env.REACT_APP_SUPABASE_URL
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ── UNIDADES ────────────────────────────────────────────────────
export const getUnidades    = ()       => supabase.from('unidades').select('*').order('orden')
export const createUnidad   = (data)   => supabase.from('unidades').insert(data)
export const updateUnidad   = (id, d)  => supabase.from('unidades').update(d).eq('id', id)
export const deleteUnidad   = (id)     => supabase.from('unidades').delete().eq('id', id)

// ── MATERIALES ──────────────────────────────────────────────────
export const getMateriales = () =>
  supabase.from('materiales').select('*, unidades(titulo)').order('created_at', { ascending: false })

export async function uploadMaterial(file, data) {
  const ext  = file.name.split('.').pop()
  const path = `${Date.now()}.${ext}`
  const { error: upErr } = await supabase.storage.from('archivos').upload(path, file)
  if (upErr) return { error: upErr }
  const { data: { publicUrl } } = supabase.storage.from('archivos').getPublicUrl(path)
  return supabase.from('materiales').insert({
    ...data, archivo_url: publicUrl, archivo_nombre: file.name, archivo_size: file.size
  })
}

export async function deleteMaterial(id, archivoUrl) {
  if (archivoUrl) {
    const path = archivoUrl.split('/archivos/')[1]
    if (path) await supabase.storage.from('archivos').remove([path])
  }
  return supabase.from('materiales').delete().eq('id', id)
}

// ── ACTIVIDADES ──────────────────────────────────────────────────
export const getActividades   = ()       => supabase.from('actividades').select('*, unidades(titulo)').order('created_at')
export const createActividad  = (data)   => supabase.from('actividades').insert(data)
export const updateActividad  = (id, d)  => supabase.from('actividades').update(d).eq('id', id)
export const deleteActividad  = (id)     => supabase.from('actividades').delete().eq('id', id)
export const toggleModoExamen = (id, v)  => supabase.from('actividades').update({ modo_examen: v }).eq('id', id)

// ── CALIFICACIONES ───────────────────────────────────────────────
export const getCalificaciones = (alumnoId) =>
  alumnoId
    ? supabase.from('calificaciones').select('*, actividades(titulo, peso, nota_maxima)').eq('alumno_id', alumnoId)
    : supabase.from('calificaciones').select('*')

export const upsertCalificacion = (data) =>
  supabase.from('calificaciones').upsert(data, { onConflict: 'alumno_id,actividad_id' })

// ── EVENTOS ──────────────────────────────────────────────────────
export const getEventos   = ()       => supabase.from('eventos').select('*').order('fecha')
export const createEvento = (data)   => supabase.from('eventos').insert(data)
export const updateEvento = (id, d)  => supabase.from('eventos').update(d).eq('id', id)
export const deleteEvento = (id)     => supabase.from('eventos').delete().eq('id', id)

// ── PERFILES / ALUMNOS ───────────────────────────────────────────
export const getAlumnos    = () => supabase.from('profiles').select('*').eq('role', 'alumno').order('apellidos')
export const createProfile = (d) => supabase.from('profiles').insert(d)

// ── BANCO DE PREGUNTAS ───────────────────────────────────────────
export const getPreguntas   = (unidadId) => {
  let q = supabase.from('preguntas').select('*, unidades(titulo)').order('created_at', { ascending: false })
  if (unidadId) q = q.eq('unidad_id', unidadId)
  return q
}
export const createPregunta = (data)  => supabase.from('preguntas').insert(data)
export const updatePregunta = (id, d) => supabase.from('preguntas').update(d).eq('id', id)
export const deletePregunta = (id)    => supabase.from('preguntas').delete().eq('id', id)

// ── CONFIGURACIÓN ────────────────────────────────────────────────
export const getConfiguracion    = ()         => supabase.from('configuracion').select('*')
export const upsertConfiguracion = (clave, valor) =>
  supabase.from('configuracion').upsert({ clave, valor, updated_at: new Date().toISOString() }, { onConflict: 'clave' })
