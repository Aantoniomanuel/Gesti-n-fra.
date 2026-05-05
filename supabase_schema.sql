-- ================================================================
-- SCHEMA: Gestión Financiera · IES Cantillana
-- Ejecutar en el SQL Editor de tu proyecto Supabase
-- ================================================================

-- 1. PERFILES DE USUARIO (extiende auth.users)
create table public.profiles (
  id          uuid references auth.users on delete cascade primary key,
  email       text not null,
  nombre      text not null,
  apellidos   text not null,
  role        text not null check (role in ('profesor', 'alumno')),
  created_at  timestamptz default now()
);

-- Trigger: crear perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, nombre, apellidos, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nombre', ''),
    coalesce(new.raw_user_meta_data->>'apellidos', ''),
    coalesce(new.raw_user_meta_data->>'role', 'alumno')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. UNIDADES DIDÁCTICAS
create table public.unidades (
  id          uuid default gen_random_uuid() primary key,
  orden       int not null,
  titulo      text not null,
  descripcion text,
  horas       int default 20,
  created_at  timestamptz default now()
);

-- Datos iniciales
insert into public.unidades (orden, titulo, descripcion, horas) values
  (1, 'El patrimonio empresarial', 'Activo, pasivo y neto patrimonial. Inventario.', 20),
  (2, 'El Plan General de Contabilidad', 'Marco normativo y estructura del PGC 2007.', 20),
  (3, 'El ciclo contable', 'Apertura, registro de operaciones, ajustes y cierre.', 22),
  (4, 'Operaciones de tráfico', 'Compras, ventas, IVA y tributos.', 22),
  (5, 'Inmovilizado y existencias', 'Valoración, amortización y provisiones.', 20),
  (6, 'Financiación e inversión', 'Recursos propios, ajenos y mercados financieros.', 20),
  (7, 'Análisis de estados financieros', 'Ratios, liquidez, solvencia y rentabilidad.', 18),
  (8, 'Presupuestos y planificación', 'Elaboración y control presupuestario.', 18);

-- 3. MATERIALES
create table public.materiales (
  id              uuid default gen_random_uuid() primary key,
  titulo          text not null,
  tipo            text not null check (tipo in ('apunte', 'ejercicio', 'examen', 'video', 'normativa', 'plantilla', 'otro')),
  unidad_id       uuid references public.unidades on delete set null,
  subido_por      uuid references public.profiles on delete set null,
  archivo_url     text,
  archivo_nombre  text,
  archivo_size    bigint,
  descripcion     text,
  created_at      timestamptz default now()
);

-- 4. ACTIVIDADES EVALUABLES
create table public.actividades (
  id              uuid default gen_random_uuid() primary key,
  titulo          text not null,
  descripcion     text,
  tipo            text not null check (tipo in ('examen', 'practica', 'trabajo', 'participacion')),
  unidad_id       uuid references public.unidades on delete set null,
  fecha_entrega   date,
  peso            numeric(5,2) default 0 check (peso >= 0 and peso <= 100),
  nota_maxima     numeric(5,2) default 10,
  created_at      timestamptz default now()
);

-- 5. CALIFICACIONES
create table public.calificaciones (
  id              uuid default gen_random_uuid() primary key,
  alumno_id       uuid references public.profiles on delete cascade,
  actividad_id    uuid references public.actividades on delete cascade,
  nota            numeric(5,2) check (nota >= 0 and nota <= 10),
  comentario      text,
  fecha_registro  timestamptz default now(),
  unique (alumno_id, actividad_id)
);

-- 6. EVENTOS / CALENDARIO
create table public.eventos (
  id          uuid default gen_random_uuid() primary key,
  titulo      text not null,
  descripcion text,
  fecha       date not null,
  hora        time,
  tipo        text not null check (tipo in ('examen', 'entrega', 'clase', 'festivo', 'otro')),
  created_at  timestamptz default now()
);

-- ================================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================================

alter table public.profiles    enable row level security;
alter table public.unidades    enable row level security;
alter table public.materiales  enable row level security;
alter table public.actividades enable row level security;
alter table public.calificaciones enable row level security;
alter table public.eventos     enable row level security;

-- Profiles: cada usuario ve el suyo; profesores ven todos
create policy "Usuarios ven su perfil" on public.profiles for select using (auth.uid() = id);
create policy "Profesores ven todos los perfiles" on public.profiles for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));
create policy "Profesores crean perfiles" on public.profiles for insert
  with check (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));
create policy "Profesores actualizan perfiles" on public.profiles for update
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- Unidades: todos leen; solo profesores escriben
create policy "Todos leen unidades" on public.unidades for select using (auth.role() = 'authenticated');
create policy "Profesores gestionan unidades" on public.unidades for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- Materiales: todos leen; solo profesores escriben
create policy "Todos leen materiales" on public.materiales for select using (auth.role() = 'authenticated');
create policy "Profesores gestionan materiales" on public.materiales for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- Actividades: todos leen; solo profesores escriben
create policy "Todos leen actividades" on public.actividades for select using (auth.role() = 'authenticated');
create policy "Profesores gestionan actividades" on public.actividades for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- Calificaciones: alumnos ven las suyas; profesores ven todas
create policy "Alumnos ven sus notas" on public.calificaciones for select
  using (auth.uid() = alumno_id);
create policy "Profesores ven todas las notas" on public.calificaciones for select
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));
create policy "Profesores gestionan notas" on public.calificaciones for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- Eventos: todos leen; solo profesores escriben
create policy "Todos leen eventos" on public.eventos for select using (auth.role() = 'authenticated');
create policy "Profesores gestionan eventos" on public.eventos for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- ================================================================
-- ACTUALIZACIÓN v2.0 — Nuevas funcionalidades
-- Ejecutar en SQL Editor de Supabase DESPUÉS del schema original
-- ================================================================

-- Añadir RA, CE y modo examen a actividades
ALTER TABLE public.actividades
  ADD COLUMN IF NOT EXISTS ra   text,
  ADD COLUMN IF NOT EXISTS ce   text,
  ADD COLUMN IF NOT EXISTS modo_examen boolean default false;

-- 7. BANCO DE PREGUNTAS
create table if not exists public.preguntas (
  id                uuid default gen_random_uuid() primary key,
  unidad_id         uuid references public.unidades on delete set null,
  tipo              text not null check (tipo in ('multiple', 'verdadero_falso', 'respuesta_corta', 'desarrollo')),
  enunciado         text not null,
  opciones          jsonb,
  respuesta_correcta text,
  dificultad        text default 'media' check (dificultad in ('facil', 'media', 'dificil')),
  ia_generada       boolean default false,
  created_at        timestamptz default now()
);

alter table public.preguntas enable row level security;

create policy "Todos leen preguntas" on public.preguntas for select using (auth.role() = 'authenticated');
create policy "Profesores gestionan preguntas" on public.preguntas for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

-- 8. CONFIGURACIÓN DEL MÓDULO
create table if not exists public.configuracion (
  id          uuid default gen_random_uuid() primary key,
  clave       text not null unique,
  valor       text not null,
  updated_at  timestamptz default now()
);

alter table public.configuracion enable row level security;

create policy "Todos leen configuracion" on public.configuracion for select using (auth.role() = 'authenticated');
create policy "Profesores gestionan configuracion" on public.configuracion for all
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'profesor'));

insert into public.configuracion (clave, valor) values
  ('curso_escolar', '2025/26'),
  ('grupo',         '2ºA · CFGS Administración y Finanzas'),
  ('centro',        'IES Cantillana'),
  ('modulo',        'Gestión Financiera')
on conflict (clave) do nothing;

-- ================================================================
-- STORAGE BUCKET para archivos
-- ================================================================
insert into storage.buckets (id, name, public) values ('archivos', 'archivos', true);

create policy "Autenticados leen archivos" on storage.objects for select
  using (bucket_id = 'archivos' and auth.role() = 'authenticated');
create policy "Profesores suben archivos" on storage.objects for insert
  with check (bucket_id = 'archivos' and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'profesor'
  ));
create policy "Profesores borran archivos" on storage.objects for delete
  using (bucket_id = 'archivos' and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'profesor'
  ));
