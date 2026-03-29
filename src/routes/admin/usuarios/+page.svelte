<!-- src/routes/admin/usuarios/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { authStore, isAuthenticated, pb } from '$lib/stores/auth.js';

  // ── Guard: solo Admin ──────────────────────────────────────────────────
  $: if ($isAuthenticated && $authStore?.rol !== 'Admin') {
    goto('/');
  }

  // ── Estado ──────────────────────────────────────────────────────────────
  let usuarios   = [];
  let loading    = true;
  let showModal  = false;
  let editingId  = null;
  let errorMsg   = '';
  let successMsg = '';

  const ROLES = ['Admin', 'Vendedor', 'Bodega', 'Consulta'];

  const formDefault = {
    email:            '',
    nombre_completo:  '',
    rol:              'Vendedor',
    password:         '',
    passwordConfirm:  ''
  };

  let form = { ...formDefault };
  let showPass = false;

  // ── Cargar usuarios ────────────────────────────────────────────────────
  async function load() {
    loading = true;
    errorMsg = '';
    try {
      console.log('[Cargar usuarios] Iniciando consulta...');
      // Cambiamos 'username' por 'email' porque username no existe en tu BD
      usuarios = await pb.collection('usuarios').getFullList({ sort: 'email' });
      console.log('[Cargar usuarios] OK:', usuarios.length, 'usuarios cargados');
    } catch (e) {
      console.error('[Cargar usuarios] Error:', e);
      errorMsg = 'Error al cargar usuarios: ' + (e.data?.message || e.message);
    } finally {
      loading = false;
    }
  }

  onMount(load);

  // ── CRUD ──────────────────────────────────────────────────────────────
  function openCreate() {
    form      = { ...formDefault };
    editingId = null;
    errorMsg  = '';
    showModal = true;
  }

  function openEdit(u) {
    form = {
      email:           u.email || '',
      nombre_completo: u.nombre_completo || '',
      rol:             u.rol || 'Vendedor',
      password:        '',
      passwordConfirm: ''
    };
    editingId = u.id;
    errorMsg  = '';
    showModal = true;
  }

  async function handleSubmit() {
    errorMsg  = '';
    successMsg = '';

    if (!editingId) {
      // Nuevo usuario
      if (!form.email)           { errorMsg = 'El correo electrónico es obligatorio.'; return; }
      if (form.password.length < 8) { errorMsg = 'La contraseña debe tener mínimo 8 caracteres.'; return; }
      if (form.password !== form.passwordConfirm) { errorMsg = 'Las contraseñas no coinciden.'; return; }

      try {
        const payload = {
          email:            form.email,
          emailVisibility:  true,
          nombre_completo:  form.nombre_completo,
          rol:              form.rol,
          password:         form.password,
          passwordConfirm:  form.passwordConfirm
        };
        console.log('[Crear usuario] payload:', payload);
        const result = await pb.collection('usuarios').create(payload);
        console.log('[Crear usuario] OK:', result);
        successMsg = `✅ Usuario creado exitosamente.`;
        showModal  = false;
        await load();
      } catch (e) {
        console.error('[Crear usuario] error completo:', e);
        console.error('[Crear usuario] e.data:', JSON.stringify(e?.data));
        const data = e?.data?.data || {};
        const campos = Object.entries(data);
        if (campos.length > 0) {
          errorMsg = campos.map(([k, v]) => `${k}: ${v.message}`).join(' | ');
        } else {
          errorMsg = `Error ${e?.status || ''}: ${e?.message || 'No se pudo crear el usuario.'} Revisa la consola del navegador (F12).`;
        }
      }
    } else {
      // Editar usuario existente
      const payload = {
        nombre_completo: form.nombre_completo,
        rol:             form.rol
      };
      // Solo cambiar contraseña si se llenó
      if (form.password) {
        if (form.password.length < 8) { errorMsg = 'La contraseña debe tener mínimo 8 caracteres.'; return; }
        if (form.password !== form.passwordConfirm) { errorMsg = 'Las contraseñas no coinciden.'; return; }
        payload.password        = form.password;
        payload.passwordConfirm = form.passwordConfirm;
      }
      try {
        await pb.collection('usuarios').update(editingId, payload);
        successMsg = `✅ Usuario actualizado correctamente.`;
        showModal  = false;
        await load();
      } catch (e) {
        errorMsg = 'Error: ' + e.message;
      }
    }
  }

  async function handleDelete(u) {
    // No permitir borrar al propio Admin
    if (u.id === $authStore?.id) {
      alert('No puedes eliminar tu propio usuario.');
      return;
    }
    if (!confirm(`¿Eliminar al usuario "${u.username}"? Esta acción no se puede deshacer.`)) return;
    try {
      await pb.collection('usuarios').delete(u.id);
      successMsg = `Usuario "${u.username}" eliminado.`;
      await load();
    } catch (e) {
      errorMsg = 'Error al eliminar: ' + e.message;
    }
  }

  function rolBadgeClass(rol) {
    const map = { Admin: 'badge-red', Vendedor: 'badge-blue', Bodega: 'badge-green', Consulta: 'badge-gray' };
    return map[rol] || 'badge-gray';
  }

  function createdDate(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('es-CO', { year:'numeric', month:'short', day:'numeric' });
  }
</script>

<div class="page-container">
  <!-- HEADER -->
  <div class="page-header">
    <div class="title-section">
      <div class="admin-badge">🔒 Solo Administradores</div>
      <h1>Gestión de Usuarios</h1>
      <p class="subtitle">Crea y administra los accesos al sistema</p>
    </div>
    <button class="btn btn-primary" on:click={openCreate}>
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
      Nuevo Usuario
    </button>
  </div>

  <!-- ALERTAS -->
  {#if errorMsg}  <div class="alert alert-error">{errorMsg}</div>{/if}
  {#if successMsg}<div class="alert alert-success">{successMsg}</div>{/if}

  <!-- TABLA -->
  <div class="card table-card mt-4">
    {#if loading}
      <div class="state-msg">Cargando usuarios…</div>
    {:else if usuarios.length === 0}
      <div class="state-msg">Sin usuarios registrados. Crea el primero.</div>
    {:else}
      <table class="modern-table">
        <thead>
          <tr>
            <th>Correo / Identidad</th>
            <th>Nombre Completo</th>
            <th>Rol</th>
            <th>Creado</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {#each usuarios as u}
            <tr class:own-row={u.id === $authStore?.id}>
              <td>
                <div class="user-cell">
                  <div class="user-av">{(u.email || u.nombre_completo || '?').charAt(0).toUpperCase()}</div>
                  <div>
                    <span class="username">{u.email || '—'}</span>
                    {#if u.id === $authStore?.id}
                      <span class="you-label">Tú</span>
                    {/if}
                    {#if u.nombre_completo}
                      <span class="fullname">{u.nombre_completo}</span>
                    {/if}
                  </div>
                </div>
              </td>
              <td>{u.nombre_completo || '—'}</td>
              <td><span class="badge {rolBadgeClass(u.rol)}">{u.rol || 'Sin rol'}</span></td>
              <td class="date-cell">{createdDate(u.created)}</td>
              <td class="text-right">
                <div class="action-btns">
                  <button class="btn-icon" title="Editar" on:click={() => openEdit(u)}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button class="btn-icon danger" title="Eliminar" on:click={() => handleDelete(u)} disabled={u.id === $authStore?.id}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>

  <!-- INFO ROLES -->
  <div class="roles-legend card mt-4">
    <div class="legend-title">🔑 Descripción de Roles</div>
    <div class="legend-grid">
      <div class="legend-item">
        <span class="badge badge-red">Admin</span>
        <span>Acceso total — puede crear usuarios y ver toda la configuración</span>
      </div>
      <div class="legend-item">
        <span class="badge badge-blue">Vendedor</span>
        <span>Puede crear cotizaciones y facturas, ver inventario</span>
      </div>
      <div class="legend-item">
        <span class="badge badge-green">Bodega</span>
        <span>Puede registrar entradas y salidas de inventario</span>
      </div>
      <div class="legend-item">
        <span class="badge badge-gray">Consulta</span>
        <span>Solo puede consultar información, sin permisos de escritura</span>
      </div>
    </div>
  </div>
</div>

<!-- MODAL CREAR / EDITAR -->
{#if showModal}
  <div class="modal-overlay" on:click|self={() => showModal = false}>
    <div class="modal-box card">
      <div class="modal-header">
        <h2>{editingId ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
        <button class="close-btn" on:click={() => showModal = false}>✕</button>
      </div>

      {#if errorMsg}
        <div class="alert alert-error mb-4">{errorMsg}</div>
      {/if}

      <form on:submit|preventDefault={handleSubmit} class="modal-form">

        <!-- Sección: Identidad -->
        <div class="form-section">
          <div class="section-title">Datos del Usuario</div>
          <div class="form-grid">
            <div class="form-group col-2">
              <label for="inp-email">Correo Electrónico <span class="req">*</span></label>
              <input
                id="inp-email"
                type="email"
                bind:value={form.email}
                class="modern-input"
                placeholder="usuario@empresa.com"
                disabled={!!editingId}
                autocomplete="off"
              />
              {#if editingId}<small class="hint">El correo no se puede cambiar.</small>{/if}
            </div>
            <div class="form-group">
              <label for="inp-nombre">Nombre Completo</label>
              <input id="inp-nombre" type="text" bind:value={form.nombre_completo} class="modern-input" placeholder="Ej: Juan García" />
            </div>
            <div class="form-group col-2">
              <label>Rol <span class="req">*</span></label>
              <div class="rol-picker">
                {#each ROLES as r}
                  <button
                    type="button"
                    class="rol-btn {form.rol === r ? 'selected ' + rolBadgeClass(r) : ''}"
                    on:click={() => form.rol = r}
                  >{r}</button>
                {/each}
              </div>
            </div>
          </div>
        </div>

        <!-- Sección: Contraseña -->
        <div class="form-section">
          <div class="section-title">
            {editingId ? 'Cambiar Contraseña (opcional)' : 'Contraseña'}
          </div>
          {#if editingId}
            <p class="hint-msg">Deja en blanco si no quieres cambiar la contraseña actual.</p>
          {/if}
          <div class="form-grid">
            <div class="form-group" style="position:relative">
              <label>Contraseña {#if !editingId}<span class="req">*</span>{/if}</label>
              <div class="pass-wrapper">
                <input
                  type={showPass ? 'text' : 'password'}
                  bind:value={form.password}
                  class="modern-input"
                  placeholder="Mínimo 8 caracteres"
                  autocomplete="new-password"
                />
                <button type="button" class="eye-btn" on:click={() => showPass = !showPass}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <div class="form-group">
              <label>Confirmar Contraseña {#if !editingId}<span class="req">*</span>{/if}</label>
              <input
                type={showPass ? 'text' : 'password'}
                bind:value={form.passwordConfirm}
                class="modern-input"
                placeholder="Repite la contraseña"
                autocomplete="new-password"
              />
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" on:click={() => showModal = false}>Cancelar</button>
          <button type="submit" class="btn btn-primary">
            {editingId ? 'Guardar Cambios' : 'Crear Usuario'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}

<style>
  .page-container { max-width: 1100px; margin: 0 auto; animation: fadeIn 0.3s ease; }
  .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
  .title-section h1 { font-size: 1.8rem; font-weight: 800; color: var(--text-primary); margin: 4px 0; letter-spacing: -0.025em; }
  .subtitle { color: var(--text-muted); margin: 0; font-size: 0.92rem; }
  .admin-badge {
    display: inline-flex; align-items: center; gap: 6px;
    background: #fef3c7; color: #92400e; border: 1px solid #fde68a;
    padding: 4px 12px; border-radius: 99px; font-size: 0.78rem; font-weight: 800;
    margin-bottom: 4px;
  }
  .mt-4 { margin-top: 16px; }
  .mb-4 { margin-bottom: 16px; }

  /* Alerts */
  .card { background: var(--bg-surface); border-radius: var(--radius-lg); border: 1px solid var(--border); box-shadow: var(--shadow-sm); }
  .alert { padding: 13px 16px; border-radius: 12px; font-weight: 600; font-size: 0.9rem; }
  .alert-error   { background: var(--danger-light); color: #991b1b; border: 1px solid #fca5a5; margin-bottom: 12px; }
  .alert-success { background: var(--success-light); color: #065f46; border: 1px solid #a7f3d0; margin-bottom: 12px; }

  /* Table */
  .table-card { overflow: hidden; }
  .modern-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
  .modern-table th { padding: 13px 16px; text-align: left; background: var(--bg-main); color: var(--text-muted); font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid var(--border); }
  .modern-table td { padding: 14px 16px; border-bottom: 1px solid var(--border); color: var(--text-secondary); vertical-align: middle; }
  .modern-table tr:last-child td { border-bottom: none; }
  .modern-table tr:hover td { background: #f8fafc; }
  .own-row td { background: #eff6ff !important; }

  .user-cell { display: flex; align-items: center; gap: 12px; }
  .user-av {
    width: 36px; height: 36px; border-radius: 50%;
    background: linear-gradient(135deg, var(--primary), #6366f1);
    color: white; font-weight: 800; font-size: 0.95rem;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .username { font-weight: 700; color: var(--text-primary); display: block; }
  .you-label { font-size: 0.72rem; font-weight: 800; color: var(--primary); background: var(--primary-light); padding: 1px 8px; border-radius: 99px; margin-left: 6px; }
  .empty-val { color: var(--text-muted); font-style: italic; }
  .date-cell { font-size: 0.83rem; color: var(--text-muted); }

  .session-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
  .session-dot.active   { background: #10b981; box-shadow: 0 0 6px rgba(16,185,129,0.5); }
  .session-dot.inactive { background: #94a3b8; }

  /* Badges */
  .badge { padding: 3px 10px; border-radius: 99px; font-size: 0.78rem; font-weight: 800; display: inline-flex; }
  .badge-red    { background: #fee2e2; color: #991b1b; }
  .badge-blue   { background: #dbeafe; color: #1d4ed8; }
  .badge-green  { background: #d1fae5; color: #065f46; }
  .badge-gray   { background: #f1f5f9; color: #475569; }

  /* Action buttons */
  .action-btns { display: flex; justify-content: flex-end; gap: 6px; }
  .btn-icon { background: none; border: none; cursor: pointer; padding: 7px; border-radius: 8px; color: var(--text-muted); transition: all 0.2s; display: flex; }
  .btn-icon:hover { background: #f1f5f9; color: var(--primary); }
  .btn-icon.danger:hover { background: var(--danger-light); color: var(--danger); }
  .btn-icon:disabled { opacity: 0.3; cursor: not-allowed; }
  .text-right { text-align: right; }

  /* Roles legend */
  .roles-legend { padding: 20px 24px; }
  .legend-title { font-size: 0.85rem; font-weight: 800; color: var(--text-secondary); margin-bottom: 14px; }
  .legend-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px; }
  .legend-item { display: flex; align-items: center; gap: 10px; font-size: 0.84rem; color: var(--text-secondary); }

  /* Buttons */
  .btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: var(--radius-md); font-weight: 700; font-size: 0.9rem; cursor: pointer; transition: all 0.2s; border: 1px solid transparent; }
  .btn-primary  { background: var(--primary); color: white; box-shadow: 0 2px 4px rgba(59,130,246,0.3); }
  .btn-primary:hover { background: var(--primary-hover); transform: translateY(-1px); }
  .btn-secondary { background: var(--bg-main); color: var(--text-secondary); border-color: var(--border); }
  .state-msg { padding: 64px; text-align: center; color: var(--text-muted); font-weight: 600; }

  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.55); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 24px; }
  .modal-box { width: 100%; max-width: 560px; padding: 32px; animation: slideUp 0.3s ease; max-height: 90vh; overflow-y: auto; }
  .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .modal-header h2 { margin: 0; font-size: 1.45rem; font-weight: 800; color: var(--text-primary); }
  .close-btn { background: none; border: none; font-size: 1.4rem; cursor: pointer; color: var(--text-muted); border-radius: 6px; }
  .close-btn:hover { background: #f1f5f9; }

  .modal-form { display: flex; flex-direction: column; gap: 24px; }
  .form-section { display: flex; flex-direction: column; gap: 14px; }
  .section-title { font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.09em; color: var(--primary); padding-bottom: 8px; border-bottom: 2px solid var(--primary-light); }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .col-2 { grid-column: 1 / -1; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group label { font-size: 0.81rem; font-weight: 700; color: var(--text-secondary); }
  .req { color: var(--danger); }
  .opt { color: var(--text-muted); font-weight: 500; font-size: 0.75rem; }
  .hint { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
  .hint-msg { font-size: 0.83rem; color: var(--text-muted); font-style: italic; margin: 0; }
  .modern-input { padding: 10px 14px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-main); font-size: 0.9rem; color: var(--text-primary); transition: all 0.2s; width: 100%; }
  .modern-input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); background: white; }
  .modern-input:disabled { opacity: 0.6; background: #f1f5f9; cursor: not-allowed; }

  /* Rol picker */
  .rol-picker { display: flex; gap: 8px; flex-wrap: wrap; }
  .rol-btn {
    padding: 7px 18px; border-radius: 99px; border: 2px solid var(--border);
    background: var(--bg-main); color: var(--text-secondary); font-size: 0.85rem;
    font-weight: 700; cursor: pointer; transition: all 0.2s;
  }
  .rol-btn:hover { border-color: var(--primary); color: var(--primary); }
  .rol-btn.selected { color: white; border-color: transparent; }
  .rol-btn.selected.badge-red   { background: #dc2626; }
  .rol-btn.selected.badge-blue  { background: var(--primary); }
  .rol-btn.selected.badge-green { background: #10b981; }
  .rol-btn.selected.badge-gray  { background: #475569; }

  /* Password */
  .pass-wrapper { position: relative; display: flex; align-items: center; }
  .pass-wrapper .modern-input { padding-right: 44px; }
  .eye-btn { position: absolute; right: 12px; background: none; border: none; cursor: pointer; font-size: 1rem; }

  .modal-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 8px; border-top: 1px solid var(--border); }

  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
</style>
