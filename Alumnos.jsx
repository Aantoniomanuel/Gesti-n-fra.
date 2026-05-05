/* src/styles/global.css */
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --navy:        #1a2744;
  --navy-light:  #243560;
  --gold:        #c9a84c;
  --gold-light:  #f0d98a;
  --gold-pale:   #faf3dc;
  --bg:          #f4f2ed;
  --surface:     #ffffff;
  --surface2:    #f8f6f1;
  --border:      rgba(26,39,68,0.1);
  --border-md:   rgba(26,39,68,0.18);
  --text:        #1a2744;
  --text-muted:  #6b7280;
  --text-light:  #9ca3af;
  --success:     #15803d;
  --success-bg:  #dcfce7;
  --danger:      #b91c1c;
  --danger-bg:   #fee2e2;
  --warning:     #92400e;
  --warning-bg:  #fef3c7;
  --info:        #1e40af;
  --info-bg:     #dbeafe;
  --radius:      10px;
  --radius-lg:   14px;
  --shadow-sm:   0 1px 3px rgba(26,39,68,0.08);
  --shadow:      0 4px 16px rgba(26,39,68,0.10);
  --shadow-lg:   0 8px 32px rgba(26,39,68,0.14);
}

html, body { height: 100%; }

body {
  font-family: 'DM Sans', sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
  font-size: 15px;
  -webkit-font-smoothing: antialiased;
}

#root { height: 100%; }

h1, h2, h3 { font-family: 'Playfair Display', serif; font-weight: 600; line-height: 1.25; }
h1 { font-size: 26px; }
h2 { font-size: 20px; }
h3 { font-size: 17px; }

/* ─── LAYOUT ─────────────────────────────────────────────────── */
.app-shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  background: var(--navy);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  padding: 0 0 1.5rem;
  overflow-y: auto;
}

.sidebar-logo {
  padding: 1.5rem 1.25rem 1rem;
  border-bottom: 1px solid rgba(255,255,255,0.07);
  margin-bottom: 0.5rem;
}

.sidebar-logo-mark {
  width: 38px; height: 38px;
  background: var(--gold);
  border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 10px;
}

.sidebar-title {
  font-family: 'Playfair Display', serif;
  font-size: 15px; font-weight: 600;
  color: #fff; line-height: 1.3;
}

.sidebar-sub {
  font-size: 11px;
  color: rgba(255,255,255,0.4);
  margin-top: 2px;
  font-weight: 300;
}

.sidebar-section {
  padding: 0.75rem 1rem 0.25rem;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.3);
  font-weight: 500;
}

.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 1.25rem;
  color: rgba(255,255,255,0.6);
  font-size: 13.5px;
  font-weight: 400;
  cursor: pointer;
  border: none; background: none; width: 100%; text-align: left;
  text-decoration: none;
  transition: color 0.15s, background 0.15s;
  border-radius: 0;
}

.nav-item:hover { color: rgba(255,255,255,0.9); background: rgba(255,255,255,0.05); }

.nav-item.active {
  color: var(--gold-light);
  background: rgba(201,168,76,0.12);
  font-weight: 500;
}

.nav-item svg { flex-shrink: 0; opacity: 0.8; }
.nav-item.active svg { opacity: 1; }

.sidebar-footer {
  margin-top: auto;
  padding: 1rem 1.25rem 0;
  border-top: 1px solid rgba(255,255,255,0.07);
}

.sidebar-user {
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 10px;
}

.avatar {
  width: 32px; height: 32px; border-radius: 50%;
  background: var(--gold);
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 500; color: var(--navy);
  flex-shrink: 0;
}

.avatar-lg {
  width: 44px; height: 44px;
  font-size: 16px;
}

.user-name {
  font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.85);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.user-role {
  font-size: 11px; color: rgba(255,255,255,0.35);
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem 2.5rem;
  background: var(--bg);
}

/* ─── CARDS ──────────────────────────────────────────────────── */
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
}

.card-sm {
  padding: 1rem 1.25rem;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
}

.stat-num {
  font-family: 'Playfair Display', serif;
  font-size: 28px; font-weight: 600;
  color: var(--text);
}

.stat-label {
  font-size: 12px; color: var(--text-muted);
  margin-top: 3px;
}

/* ─── BUTTONS ────────────────────────────────────────────────── */
.btn {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 9px 18px;
  border-radius: var(--radius);
  font-family: 'DM Sans', sans-serif;
  font-size: 13.5px; font-weight: 500;
  cursor: pointer; border: none;
  transition: opacity 0.15s, transform 0.1s;
  text-decoration: none;
  white-space: nowrap;
}

.btn:active { transform: scale(0.98); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-primary { background: var(--navy); color: #fff; }
.btn-primary:hover { opacity: 0.88; }

.btn-gold { background: var(--gold); color: var(--navy); }
.btn-gold:hover { opacity: 0.88; }

.btn-ghost {
  background: transparent;
  color: var(--text-muted);
  border: 1px solid var(--border-md);
}
.btn-ghost:hover { background: var(--surface2); color: var(--text); }

.btn-danger { background: var(--danger-bg); color: var(--danger); }
.btn-danger:hover { opacity: 0.8; }

.btn-sm { padding: 6px 13px; font-size: 12.5px; }

/* ─── FORMS ──────────────────────────────────────────────────── */
.form-group { margin-bottom: 1.1rem; }

.form-label {
  display: block;
  font-size: 12.5px; font-weight: 500; color: var(--text-muted);
  margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.04em;
}

.form-input, .form-select, .form-textarea {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--border-md);
  border-radius: var(--radius);
  background: var(--surface);
  font-family: 'DM Sans', sans-serif;
  font-size: 14px; color: var(--text);
  transition: border-color 0.15s, box-shadow 0.15s;
  outline: none;
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  border-color: var(--navy);
  box-shadow: 0 0 0 3px rgba(26,39,68,0.07);
}

.form-textarea { resize: vertical; min-height: 90px; }

/* ─── TABLE ──────────────────────────────────────────────────── */
.table-wrap { overflow-x: auto; }

table { width: 100%; border-collapse: collapse; }

th {
  font-size: 11px; font-weight: 500; text-transform: uppercase;
  letter-spacing: 0.06em; color: var(--text-muted);
  padding: 10px 14px; text-align: left;
  border-bottom: 1px solid var(--border);
  background: var(--surface2);
}

th:first-child { border-radius: var(--radius) 0 0 0; }
th:last-child { border-radius: 0 var(--radius) 0 0; }

td {
  padding: 11px 14px; font-size: 13.5px;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

tr:last-child td { border-bottom: none; }
tr:hover td { background: var(--surface2); }

/* ─── BADGES ─────────────────────────────────────────────────── */
.badge {
  display: inline-flex; align-items: center;
  padding: 3px 10px; border-radius: 20px;
  font-size: 11.5px; font-weight: 500;
}

.badge-examen    { background: var(--warning-bg); color: var(--warning); }
.badge-practica  { background: var(--info-bg);    color: var(--info); }
.badge-trabajo   { background: var(--success-bg); color: var(--success); }
.badge-participacion { background: #ede9fe; color: #5b21b6; }
.badge-apunte    { background: var(--info-bg);    color: var(--info); }
.badge-ejercicio { background: var(--success-bg); color: var(--success); }
.badge-video     { background: var(--warning-bg); color: var(--warning); }
.badge-normativa { background: #ede9fe;            color: #5b21b6; }
.badge-plantilla { background: var(--surface2);    color: var(--text-muted); }
.badge-otro      { background: var(--surface2);    color: var(--text-muted); }
.badge-festivo   { background: #fee2e2;            color: #991b1b; }
.badge-clase     { background: var(--info-bg);     color: var(--info); }
.badge-entrega   { background: var(--success-bg);  color: var(--success); }
.badge-profesor  { background: var(--gold-pale);   color: #92400e; }
.badge-alumno    { background: var(--info-bg);      color: var(--info); }

/* ─── MODAL ──────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 1rem;
  backdrop-filter: blur(2px);
}

.modal {
  background: var(--surface);
  border-radius: var(--radius-lg);
  width: 100%; max-width: 540px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center; justify-content: space-between;
}

.modal-title {
  font-family: 'Playfair Display', serif;
  font-size: 17px; font-weight: 600;
}

.modal-body { padding: 1.5rem; }

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--border);
  display: flex; justify-content: flex-end; gap: 8px;
}

/* ─── MISC ───────────────────────────────────────────────────── */
.page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  margin-bottom: 1.75rem; gap: 1rem;
}

.page-title { margin-bottom: 3px; }
.page-sub { font-size: 13px; color: var(--text-muted); }

.grid-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px; margin-bottom: 1.75rem;
}

.divider { border: none; border-top: 1px solid var(--border); margin: 1.5rem 0; }

.empty-state {
  text-align: center; padding: 3rem 1rem;
  color: var(--text-muted); font-size: 14px;
}

.nota-cell {
  font-weight: 500; font-size: 14px; text-align: center;
}

.nota-alta  { color: var(--success); }
.nota-media { color: var(--warning); }
.nota-baja  { color: var(--danger); }
.nota-vacia { color: var(--text-light); }

.chip {
  display: inline-flex; align-items: center; gap: 5px;
  background: var(--surface2); border: 1px solid var(--border);
  border-radius: 20px; padding: 4px 11px;
  font-size: 12px; color: var(--text-muted); cursor: pointer;
  transition: border-color 0.15s;
}
.chip:hover { border-color: var(--border-md); }
.chip.active { background: var(--navy); color: #fff; border-color: var(--navy); }

.loader {
  display: flex; align-items: center; justify-content: center;
  height: 200px; color: var(--text-muted); font-size: 14px; gap: 10px;
}

@keyframes spin { to { transform: rotate(360deg); } }
.spinner {
  width: 18px; height: 18px; border-radius: 50%;
  border: 2px solid var(--border-md);
  border-top-color: var(--navy);
  animation: spin 0.7s linear infinite;
}

.alert {
  padding: 10px 14px; border-radius: var(--radius);
  font-size: 13px; margin-bottom: 1rem;
}
.alert-danger  { background: var(--danger-bg);  color: var(--danger); }
.alert-success { background: var(--success-bg); color: var(--success); }

input[type="file"] { display: none; }

.file-drop {
  border: 2px dashed var(--border-md);
  border-radius: var(--radius);
  padding: 2rem; text-align: center;
  cursor: pointer; transition: border-color 0.15s, background 0.15s;
  color: var(--text-muted); font-size: 14px;
}
.file-drop:hover { border-color: var(--navy); background: var(--surface2); }

.nota-input {
  width: 70px; padding: 5px 8px;
  border: 1px solid var(--border-md); border-radius: 6px;
  font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
  text-align: center; outline: none;
  background: var(--surface);
}
.nota-input:focus { border-color: var(--navy); box-shadow: 0 0 0 3px rgba(26,39,68,0.07); }

/* ─── RA / CE BADGES ────────────────────────────────────────── */
.badge-ra {
  display: inline-flex; align-items: center;
  padding: 2px 8px; border-radius: 12px;
  background: var(--navy); color: var(--gold-light);
  font-size: 11px; font-weight: 600;
  font-family: 'DM Sans', sans-serif;
}

/* ─── MODO EXAMEN ────────────────────────────────────────────── */
.badge-modo-examen {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 10px; border-radius: 20px;
  background: var(--warning-bg); color: var(--warning);
  font-size: 12px; font-weight: 500;
}

.btn-examen-on {
  background: var(--warning-bg); color: var(--warning);
  border: 1px solid #d97706;
}
.btn-examen-on:hover { opacity: 0.8; }

.row-examen { background: rgba(254,243,199,0.4) !important; }
.row-examen td { background: rgba(254,243,199,0.4) !important; }

/* ─── TOGGLE SWITCH ─────────────────────────────────────────── */
.toggle-btn {
  width: 40px; height: 22px;
  background: var(--border-md); border-radius: 11px;
  border: none; cursor: pointer; position: relative;
  flex-shrink: 0; transition: background 0.2s;
}
.toggle-btn.toggle-on { background: var(--warning); }

.toggle-knob {
  position: absolute; top: 3px; left: 3px;
  width: 16px; height: 16px;
  background: #fff; border-radius: 50%;
  transition: transform 0.2s;
  display: block;
}
.toggle-btn.toggle-on .toggle-knob { transform: translateX(18px); }

/* ─── BANCO DE PREGUNTAS ─────────────────────────────────────── */
.badge-facil  { background: var(--success-bg); color: var(--success); }
.badge-media  { background: var(--info-bg);    color: var(--info); }
.badge-dificil{ background: var(--danger-bg);  color: var(--danger); }

/* ─── CONFIGURACION ──────────────────────────────────────────── */
.config-section { margin-bottom: 1.75rem; }
.config-section h3 { margin-bottom: 1rem; }
