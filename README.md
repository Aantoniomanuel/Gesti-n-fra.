# 🏛️ Plataforma Gestión Financiera · IES Cantillana

Aplicación web para impartir el módulo de **Gestión Financiera** del CFGS de Administración y Finanzas.

---

## ✅ Funcionalidades

| Función | Profesor | Alumno |
|---|---|---|
| Login / sesión | ✅ | ✅ |
| Ver unidades didácticas | ✅ | ✅ |
| Crear / editar / eliminar unidades | ✅ | ❌ |
| Ver materiales y descargar | ✅ | ✅ |
| Subir y eliminar materiales | ✅ | ❌ |
| Ver actividades evaluables | ✅ | ✅ |
| Crear / editar / eliminar actividades | ✅ | ❌ |
| Libro de calificaciones (todos los alumnos) | ✅ | ❌ |
| Ver mis notas y media ponderada | ❌ | ✅ |
| Calendario de eventos | ✅ | ✅ |
| Crear / editar / eliminar eventos | ✅ | ❌ |
| Gestión de alumnos | ✅ | ❌ |
| Dashboard con resumen | ✅ | ✅ |

---

## 🚀 Puesta en marcha (paso a paso)

### PASO 1 — Crear proyecto en Supabase (gratis)

1. Ve a [https://supabase.com](https://supabase.com) y crea una cuenta gratuita
2. Crea un nuevo proyecto (elige región **EU West** para cumplir GDPR)
3. Espera 2 minutos a que se inicialice

### PASO 2 — Crear la base de datos

1. En tu proyecto de Supabase, ve a **SQL Editor** (menú lateral)
2. Abre el archivo `supabase_schema.sql` que hay en esta carpeta
3. Copia todo el contenido y pégalo en el editor
4. Pulsa **Run** — esto crea todas las tablas, políticas de seguridad y datos iniciales

### PASO 3 — Obtener las claves de API

1. En Supabase ve a **Settings → API**
2. Copia:
   - **Project URL** → es tu `SUPABASE_URL`
   - **anon / public key** → es tu `SUPABASE_ANON_KEY`

### PASO 4 — Configurar el proyecto

1. En la carpeta del proyecto, copia el archivo de ejemplo:
   ```
   cp .env.example .env
   ```
2. Abre `.env` y rellena con tus datos:
   ```
   REACT_APP_SUPABASE_URL=https://xxxx.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=eyJhbGci...
   ```

### PASO 5 — Crear el usuario profesor

1. En Supabase ve a **Authentication → Users → Add user**
2. Introduce el email y contraseña del profesor
3. Ve a **SQL Editor** y ejecuta esto (cambia el UUID por el del usuario recién creado):
   ```sql
   INSERT INTO public.profiles (id, email, nombre, apellidos, role)
   VALUES ('UUID-DEL-USUARIO', 'email@iescanillana.es', 'Nombre', 'Apellidos', 'profesor');
   ```
4. Puedes ver el UUID del usuario en Authentication → Users

### PASO 6 — Instalar dependencias y arrancar

```bash
# Instalar dependencias (solo la primera vez)
npm install

# Arrancar en modo desarrollo
npm start
```

La app se abrirá en `http://localhost:3000`

---

## 📦 Despliegue en producción (Vercel — gratis)

1. Sube el proyecto a GitHub
2. Ve a [https://vercel.com](https://vercel.com) y conecta tu repositorio
3. En la configuración del proyecto añade las variables de entorno:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
4. Pulsa **Deploy** — en 2 minutos tendrás tu URL pública

---

## 🗂️ Estructura del proyecto

```
gestion-financiera/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── Layout.jsx          # Barra lateral + navegación
│   ├── hooks/
│   │   └── useAuth.js          # Contexto de autenticación
│   ├── lib/
│   │   └── supabase.js         # Cliente y funciones de BD
│   ├── pages/
│   │   ├── Login.jsx           # Pantalla de acceso
│   │   ├── Dashboard.jsx       # Inicio / resumen
│   │   ├── Unidades.jsx        # Unidades didácticas
│   │   ├── Materiales.jsx      # Subida y descarga de archivos
│   │   ├── Actividades.jsx     # Actividades evaluables
│   │   ├── Evaluacion.jsx      # Libro de calificaciones (profesor)
│   │   ├── MisNotas.jsx        # Notas del alumno
│   │   ├── Calendario.jsx      # Eventos y fechas
│   │   └── Alumnos.jsx         # Gestión de alumnos
│   ├── styles/
│   │   └── global.css          # Estilos globales
│   ├── App.jsx                 # Rutas principales
│   └── index.js                # Punto de entrada
├── supabase_schema.sql         # ⭐ Esquema completo de la BD
├── .env.example                # Plantilla de variables de entorno
└── package.json
```

---

## 👥 Añadir alumnos

**Opción A — Desde Supabase (recomendada):**
1. Supabase → Authentication → Users → Add user
2. El trigger automático crea su perfil con role `alumno`

**Opción B — Desde la plataforma:**
1. Entra como profesor
2. Ve a Alumnos → Registrar alumno
3. Introduce nombre, apellidos, email y contraseña provisional

---

## 🔧 Personalización sugerida

- **Cambiar nombre del centro**: busca "IES Cantillana" en `Layout.jsx` y `Login.jsx`
- **Cambiar colores**: edita las variables `--navy` y `--gold` en `global.css`
- **Añadir más unidades**: desde la propia plataforma como profesor, o editando el SQL inicial
- **Logo del centro**: sustituye el SVG del logo en `Layout.jsx` y `Login.jsx` por una etiqueta `<img>`

---

## 📋 Requisitos técnicos

- Node.js 18 o superior
- Cuenta gratuita en Supabase
- Navegador moderno (Chrome, Firefox, Safari, Edge)

---

*Desarrollado para IES Cantillana · CFGS Administración y Finanzas · Módulo Gestión Financiera*
