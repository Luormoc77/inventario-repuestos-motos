<!-- src/routes/taller/tecnicos/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let tecnicos = [];
  let loading = false;
  let showModal = false;
  let editingId = null;

  let form = {
    numero_identificacion: '',
    codigo_tecnico: '',
    nombre_tecnico: '',
    estado_tecnico: 'Activo'
  };

  async function cargarTecnicos() {
    loading = true;
    try {
      tecnicos = await pb.collection('tecnicos_vehiculos').getFullList({ sort: 'nombre_tecnico' });
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  function openCreate() {
    form = { numero_identificacion: '', codigo_tecnico: '', nombre_tecnico: '', estado_tecnico: 'Activo' };
    editingId = null;
    showModal = true;
  }

  function openEdit(t) {
    form = { ...t };
    editingId = t.id;
    showModal = true;
  }

  async function guardar() {
    try {
      if (editingId) {
        await pb.collection('tecnicos_vehiculos').update(editingId, form);
      } else {
        await pb.collection('tecnicos_vehiculos').create(form);
      }
      showModal = false;
      await cargarTecnicos();
    } catch (e) {
      alert("Error: " + e.message);
    }
  }

  async function eliminar(id) {
    if (confirm('¿Eliminar este técnico?')) {
      await pb.collection('tecnicos_vehiculos').delete(id);
      await cargarTecnicos();
    }
  }

  onMount(cargarTecnicos);
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA PREMIUM -->
  <div class="header-banner blue-theme shadow-premium">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">👨‍🔧</div>
        <div>
          <h1>Gestión de Técnicos</h1>
          <p>Directorio de mecánicos especializados y personal de taller</p>
        </div>
      </div>
      <button class="btn btn-white" on:click={openCreate}>+ Nuevo Técnico</button>
    </div>
  </div>

  <!-- TABLA DE TÉCNICOS -->
  <div class="card-main mt-6 shadow-premium">
    <table class="modern-table">
      <thead>
        <tr>
          <th>ID TÉCNICO</th>
          <th>IDENTIFICACIÓN</th>
          <th>NOMBRE COMPLETO</th>
          <th class="text-center">ESTADO LABORAL</th>
          <th class="text-right">ACCIONES</th>
        </tr>
      </thead>
      <tbody>
        {#if loading}
          <tr><td colspan="5" class="loading-td">Actualizando personal técnico...</td></tr>
        {:else if tecnicos.length === 0}
          <tr><td colspan="5" class="loading-td">No hay técnicos registrados.</td></tr>
        {:else}
          {#each tecnicos as t}
            <tr>
              <td><span class="code-badge">{t.codigo_tecnico}</span></td>
              <td><span class="id-text">ID: {t.numero_identificacion}</span></td>
              <td><strong class="t-name">{t.nombre_tecnico.toUpperCase()}</strong></td>
              <td class="text-center">
                <span class="status-badge {t.estado_tecnico === 'Activo' ? 'active' : 'inactive'}">
                  {t.estado_tecnico}
                </span>
              </td>
              <td class="text-right">
                <div class="actions-wrapper">
                  <button class="action-btn edit" title="Editar Perfil" on:click={() => openEdit(t)}>✎</button>
                  <button class="action-btn delete" title="Eliminar" on:click={() => eliminar(t.id)}>✕</button>
                </div>
              </td>
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
  </div>

  <!-- MODAL PREMIUM (REDiseñado) -->
  {#if showModal}
    <div class="modal-overlay">
      <div class="modal-card fadeIn">
        <div class="modal-head-premium">
          <div class="head-info">
             <span class="head-icon">👨‍🔧</span>
             <div>
               <h2>{editingId ? 'EDITAR FICHA' : 'REGISTRO DE TÉCNICO'}</h2>
               <p>{editingId ? 'Ajuste los datos del colaborador seleccionado' : 'Ingrese un nuevo integrante al personal del taller'}</p>
             </div>
          </div>
          <button class="btn-close" on:click={() => showModal = false}>✕</button>
        </div>

        <div class="modal-body-premium">
          <div class="form-row">
            <div class="form-group flex-1">
              <label>CÓDIGO DE TALLER <span class="req">*</span></label>
              <div class="input-container">
                <input type="text" bind:value={form.codigo_tecnico} class="premium-input" placeholder="Ej: TEC-01" />
              </div>
            </div>
            <div class="form-group flex-1">
              <label>NÚMERO DE CÉDULA <span class="req">*</span></label>
              <div class="input-container">
                <input type="text" bind:value={form.numero_identificacion} class="premium-input" placeholder="Sin puntos ni guiones" />
              </div>
            </div>
          </div>

          <div class="form-group mt-5">
            <label>NOMBRE COMPLETO DEL TÉCNICO <span class="req">*</span></label>
            <div class="input-container">
              <input type="text" bind:value={form.nombre_tecnico} class="premium-input" placeholder="Escriba el nombre y apellido" />
            </div>
          </div>

          <div class="form-group mt-5">
            <label>ESTADO DE DISPONIBILIDAD</label>
            <div class="input-container">
              <select bind:value={form.estado_tecnico} class="premium-select">
                <option value="Activo">ACTIVO (DISPONIBLE PARA ÓRDENES)</option>
                <option value="Inactivo">INACTIVO (FUERA DE LÍNEA / VACACIONES)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="modal-foot-premium">
          <button class="btn-p btn-p-sec" on:click={() => showModal = false}>CANCELAR</button>
          <button class="btn-p btn-p-prim pulse" on:click={guardar}>
            {editingId ? 'GUARDAR CAMBIOS' : 'REGISTRAR TÉCNICO 🚀'}
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .page-container { max-width: 1150px; margin: 0 auto; padding: 0 20px; }
  .mt-6 { margin-top: 24px; }
  .mt-5 { margin-top: 20px; }
  .shadow-premium { box-shadow: 0 10px 40px rgba(37, 99, 235, 0.08); }

  /* CABECERA */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .blue-theme { background: linear-gradient(135deg, #2563eb, #1e40af); }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.85); font-weight: 600; margin: 4px 0 0 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }

  /* TABLA */
  .card-main { background: white; border-radius: 0 0 24px 24px; border: 1.5px solid #e2e8f0; border-top: none; overflow: hidden; }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #f8fafc; padding: 16px 20px; text-align: left; font-size: 0.65rem; font-weight: 950; color: #64748b; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 2px solid #eff6ff; }
  .modern-table td { padding: 15px 20px; border-bottom: 1.5px solid #f8fafc; font-size: 0.95rem; vertical-align: middle; }
  
  .code-badge { background: #eff6ff; color: #2563eb; padding: 4px 10px; border-radius: 10px; font-weight: 950; font-family: monospace; font-size: 0.85rem; border: 1.5px solid #dbeafe; }
  .id-text { color: #94a3b8; font-weight: 800; font-size: 0.8rem; }
  .t-name { color: #1e293b; letter-spacing: -0.01em; }

  .status-badge { padding: 6px 14px; border-radius: 99px; font-size: 0.65rem; font-weight: 950; text-transform: uppercase; letter-spacing: 0.05em; }
  .status-badge.active { background: #dcfce7; color: #15803d; border: 1.5px solid #bbf7d0; }
  .status-badge.inactive { background: #fee2e2; color: #b91c1c; border: 1.5px solid #fecaca; }

  /* BOTONES */
  .btn { padding: 12px 24px; border-radius: 14px; font-weight: 900; cursor: pointer; border: none; transition: 0.25s; font-size: 0.85rem; }
  .btn-white { background: white; color: #2563eb; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
  .btn-white:hover { transform: scale(1.05); box-shadow: 0 8px 20px rgba(0,0,0,0.15); }

  .actions-wrapper { display: flex; justify-content: flex-end; gap: 8px; }
  .action-btn { width: 34px; height: 34px; border-radius: 10px; border: none; cursor: pointer; transition: 0.2s; font-size: 0.9rem; color: white !important; display: flex; align-items: center; justify-content: center; font-weight: 950; }
  .action-btn.edit { background: #2563eb; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2); }
  .action-btn.delete { background: #64748b; }
  .action-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }

  /* MODAL PREMIUM REDiseñado */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(8px); padding: 20px; }
  .modal-card { background: white; width: 100%; max-width: 550px; border-radius: 28px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); overflow: hidden; }
  
  .modal-head-premium { background: linear-gradient(135deg, #1e293b, #0f172a); padding: 25px 30px; display: flex; justify-content: space-between; align-items: flex-start; color: white; border-bottom: 4px solid #2563eb; }
  .head-info h2 { font-size: 1.35rem; font-weight: 950; margin: 0; letter-spacing: 0.05em; color: white; }
  .head-info p { margin: 4px 0 0 0; font-size: 0.75rem; color: #94a3b8; font-weight: 600; }
  .head-icon { font-size: 1.5rem; display: block; margin-bottom: 10px; }
  
  .btn-close { background: rgba(255,255,255,0.1); border: none; color: white; width: 32px; height: 32px; border-radius: 8px; font-weight: 900; cursor: pointer; }
  .btn-close:hover { background: #ef4444; }

  .modal-body-premium { padding: 30px; }
  .form-row { display: flex; gap: 20px; }
  .flex-1 { flex: 1; }
  .form-group label { display: block; font-size: 0.65rem; font-weight: 950; color: #64748b; letter-spacing: 0.05em; margin-bottom: 8px; }
  
  .premium-input, .premium-select { width: 100%; padding: 14px 18px; border-radius: 14px; border: 2px solid #f1f5f9; background: #f8fafc; font-size: 0.95rem; font-weight: 800; color: #1e293b; transition: 0.2s; box-sizing: border-box; }
  .premium-input:focus, .premium-select:focus { border-color: #2563eb; background: white; outline: none; box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1); }
  .premium-select { cursor: pointer; }

  .modal-foot-premium { padding: 20px 30px; background: #f8fafc; border-top: 2px solid #f1f5f9; display: flex; justify-content: space-between; gap: 15px; }
  .btn-p { display: flex; align-items: center; justify-content: center; flex: 1; padding: 14px; border-radius: 14px; font-weight: 950; font-size: 0.85rem; border: none; cursor: pointer; transition: 0.2s; letter-spacing: 0.05em; }
  .btn-p-prim { background: #2563eb; color: white; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); }
  .btn-p-sec { background: transparent; color: #64748b; font-weight: 800; }
  .btn-p:hover { transform: translateY(-2px); filter: brightness(1.1); }

  .req { color: #ef4444; }
  .pulse { animation: pulse-shadow 2s infinite; }
  @keyframes pulse-shadow { 0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.5); } 70% { box-shadow: 0 0 0 10px rgba(37, 99, 235, 0); } 100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); } }

  .loading-td { padding: 60px !important; text-align: center; color: #94a3b8; font-weight: 800; font-size: 1rem; }
  .text-center { text-align: center !important; }
  .text-right { text-align: right !important; }

  .fadeIn { animation: fadeIn 0.4s ease-out; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

  @media (max-width: 640px) {
    .form-row { flex-direction: column; gap: 20px; }
    .page-header { flex-direction: column; text-align: center; gap: 20px; }
    .modal-foot-premium { flex-direction: column-reverse; }
  }
</style>
