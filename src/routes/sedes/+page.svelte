<!-- src/routes/sedes/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let sedes = [];
  let loading = true;
  let showModal = false;
  let editingId = null;

  const formDefault = {
    codigo: '',
    nombre: '',
    direccion: '',
    telefono: ''
  };

  let form = { ...formDefault };

  async function load() {
    loading = true;
    try {
      sedes = await pb.collection('sedes').getFullList({ sort: 'nombre' });
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  onMount(load);

  function openCreate() {
    form = { ...formDefault };
    editingId = null;
    showModal = true;
  }

  function openEdit(s) {
    form = { ...s };
    editingId = s.id;
    showModal = true;
  }

  async function handleSubmit() {
    try {
      if (editingId) {
        await pb.collection('sedes').update(editingId, form);
      } else {
        await pb.collection('sedes').create(form);
      }
      showModal = false;
      await load();
    } catch (e) {
      alert('Error: ' + e.message);
    }
  }

  async function handleDelete(id) {
    if (confirm('¿Eliminar esta sede?')) {
      await pb.collection('sedes').delete(id);
      await load();
    }
  }
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA (AMBER THEME) -->
  <div class="header-banner amber-theme">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">📍</div>
        <div>
          <h1>Gestión de Sedes</h1>
          <p>Administre los puntos de operación y centros de servicio oficial</p>
        </div>
      </div>
      <button class="btn btn-white" on:click={openCreate}>+ Nueva Sede</button>
    </div>
  </div>

  <!-- TABLA MODERNA ESTILO TÉCNICOS -->
  <div class="card table-container">
    {#if loading}
      <div class="loader">Cargando centros operativos...</div>
    {:else if sedes.length === 0}
      <div class="loader">No hay sedes registradas aún.</div>
    {:else}
      <table class="modern-table">
        <thead>
          <tr>
            <th>Código Sede</th>
            <th>Nombre del Centro</th>
            <th>Dirección de Operación</th>
            <th class="text-center">Teléfono</th>
            <th class="text-right" style="width: 140px; padding-right: 15px;">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {#each sedes as s}
            <tr>
              <td><span class="code-badge">{s.codigo}</span></td>
              <td class="name-col"><strong>{s.nombre}</strong></td>
              <td class="addr-text">{s.direccion || 'Sin dirección registrada'}</td>
              <td class="text-center">
                <span class="tel-badge">{s.telefono || '—'}</span>
              </td>
              <td>
                <div class="actions-wrapper">
                  <button class="edit-btn-custom" on:click={() => openEdit(s)}>✎</button>
                  <button class="del-btn-custom" on:click={() => handleDelete(s.id)}>✕</button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

<!-- MODAL -->
{#if showModal}
  <div class="modal-overlay" on:click|self={() => showModal = false}>
    <div class="modal-box card">
      <div class="modal-header">
        <h2>{editingId ? 'Editar' : 'Nueva'} Sede</h2>
        <button class="close-btn" on:click={() => showModal = false}>✕</button>
      </div>
      <form on:submit|preventDefault={handleSubmit} class="modal-form">
        <div class="form-grid">
          <div class="form-group">
            <label>Código <span class="req">*</span></label>
            <input type="text" bind:value={form.codigo} required class="modern-input" placeholder="Ej: BOG-01" />
          </div>
          <div class="form-group">
            <label>Nombre <span class="req">*</span></label>
            <input type="text" bind:value={form.nombre} required class="modern-input" placeholder="Ej: Sede Principal" />
          </div>
          <div class="form-group col-2">
            <label>Dirección</label>
            <input type="text" bind:value={form.direccion} class="modern-input" placeholder="Calle, número, barrio…" />
          </div>
          <div class="form-group">
            <label>Teléfono</label>
            <input type="text" bind:value={form.telefono} class="modern-input" placeholder="Ej: 6011234567" />
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" on:click={() => showModal = false}>Cancelar</button>
          <button type="submit" class="btn btn-primary">{editingId ? 'Guardar Cambios' : 'Crear Sede'}</button>
        </div>
      </form>
    </div>
  </div>
{/if}

<style>
  .page-container { max-width: 1000px; margin: 0 auto; padding: 0 20px; }
  
  /* BANNER THEME AMBER */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .amber-theme { background: #f59e0b; }
  
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.8); font-weight: 600; margin: 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }

  /* TABLA MODERN (TÉCNICOS STYLE) */
  .table-container { background: white; border-radius: 0 0 20px 20px; border: 1.5px solid #e2e8f0; border-top: none; padding: 0; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #fffbeb; padding: 14px 20px; text-align: left; font-size: 0.72rem; font-weight: 950; text-transform: uppercase; color: #f59e0b; border-bottom: 1.5px solid #fef3c7; }
  .modern-table td { padding: 14px 20px; border-bottom: 1px solid #f8fafc; font-size: 0.95rem; vertical-align: middle; }

  /* CELDAS DETALLADAS */
  .code-badge { background: #fffbeb; color: #f59e0b; padding: 4px 10px; border-radius: 8px; font-weight: 900; font-family: monospace; font-size: 0.85rem; border: 1.5px solid #fef3c7; }
  .addr-text { font-size: 0.85rem; font-weight: 600; color: #64748b; }
  .tel-badge { font-size: 0.7rem; font-weight: 800; color: #f59e0b; background: #fffbeb; padding: 3px 8px; border-radius: 6px; border: 1px solid #fef3c7; }

  /* ACCIONES COMPACTAS */
  .actions-wrapper { display: flex; justify-content: flex-end; gap: 10px; }
  .edit-btn-custom, .del-btn-custom { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; font-size: 0.9rem; font-weight: 950; transition: 0.2s; color: white !important; }
  .edit-btn-custom { background: #f59e0b !important; box-shadow: 0 4px 6px rgba(245, 158, 11, 0.2); }
  .del-btn-custom { background: #ef4444 !important; box-shadow: 0 4px 6px rgba(239, 68, 68, 0.2); }
  .edit-btn-custom:hover, .del-btn-custom:hover { transform: translateY(-2px); filter: brightness(1.1); box-shadow: 0 6px 12px rgba(0,0,0,0.15); }

  /* BOTONES GENERALES */
  .btn { padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; font-size: 0.8rem; }
  .btn-white { background: white; color: #f59e0b; }
  .btn-white:hover { transform: scale(1.05); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
  .btn-secondary { background: #f1f5f9; color: #64748b; }
  .btn-primary { background: #f59e0b; color: white; }

  /* MODAL ESTILIZADO */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
  .modal-box { background: white; width: 100%; max-width: 480px; border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.2); border: 1.5px solid #f59e0b; padding: 0 !important; overflow: hidden; }
  .modal-header { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; background: #fffbeb; }
  .modal-header h2 { font-size: 1.1rem; font-weight: 950; color: #f59e0b; margin: 0; }
  .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #94a3b8; }
  .modal-form { padding: 25px; }
  .form-group { display: flex; flex-direction: column; gap: 5px; margin-bottom: 15px; }
  .form-group.col-2 { grid-column: span 2; }
  .form-group label { font-size: 0.72rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .modern-input { padding: 10px 14px; border-radius: 10px; border: 1.5px solid #e2e8f0; font-size: 0.9rem; font-weight: 600; background: #f8fafc; }
  .modern-input:focus { outline: none; border-color: #f59e0b; background: white; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1); }
  .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 15px; border-top: 1.5px solid #f1f5f9; }

  .loader { padding: 48px; text-align: center; color: #64748b; font-weight: 700; }
  .req { color: #ef4444; }
  .mt-6 { margin-top: 24px; }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @media (max-width: 640px) {
    .page-header { flex-direction: column; gap: 15px; text-align: center; }
  }
</style>
