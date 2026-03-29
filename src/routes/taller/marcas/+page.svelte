<!-- src/routes/taller/marcas/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import PocketBase from 'pocketbase';

  const pb = new PocketBase('http://127.0.0.1:8090');

  let marcas = [];
  let loading = false;
  let showModal = false;
  let editingId = null;

  let form = {
    codigo: '',
    nombre_marca: ''
  };

  async function cargarMarcas() {
    loading = true;
    try {
      marcas = await pb.collection('marcas').getFullList({ sort: 'nombre_marca' });
    } catch (e) {
      console.error(e);
    } finally {
      loading = false;
    }
  }

  function openCreate() {
    form = { codigo: '', nombre_marca: '' };
    editingId = null;
    showModal = true;
  }

  function openEdit(m) {
    form = { ...m };
    editingId = m.id;
    showModal = true;
  }

  async function guardar() {
    try {
      if (editingId) {
        await pb.collection('marcas').update(editingId, form);
      } else {
        await pb.collection('marcas').create(form);
      }
      showModal = false;
      await cargarMarcas();
    } catch (e) {
      alert("Error: " + e.message);
    }
  }

  async function eliminar(id) {
    if (confirm('¿Eliminar esta marca?')) {
      await pb.collection('marcas').delete(id);
      await cargarMarcas();
    }
  }

  onMount(cargarMarcas);
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA ORANGE -->
  <div class="header-banner orange-theme shadow-premium">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">🏷️</div>
        <div>
          <h1>Gestión de Marcas</h1>
          <p>Catálogo centralizado de marcas disponibles para talleres e inventarios</p>
        </div>
      </div>
      <button class="btn btn-white" on:click={openCreate}>+ Nueva Marca</button>
    </div>
  </div>

  <!-- TABLA DE MARCAS -->
  <div class="card-main mt-6 shadow-premium">
    <table class="modern-table">
      <thead>
        <tr>
          <th style="width: 150px;">CÓDIGO INTERNO</th>
          <th>NOMBRE DE LA MARCA</th>
          <th class="text-right">GESTIONAR</th>
        </tr>
      </thead>
      <tbody>
        {#if loading}
          <tr><td colspan="3" class="loading-td">Actualizando catálogo de marcas...</td></tr>
        {:else}
          {#each marcas as m}
            <tr>
              <td><span class="code-badge">{m.codigo || 'S/C'}</span></td>
              <td><strong class="brand-name">{m.nombre_marca.toUpperCase()}</strong></td>
              <td class="text-right">
                <div class="actions-wrapper">
                  <button class="action-btn edit" title="Editar" on:click={() => openEdit(m)}>✎</button>
                  <button class="action-btn delete" title="Eliminar" on:click={() => eliminar(m.id)}>✕</button>
                </div>
              </td>
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
  </div>

  <!-- MODAL PREMIUM REDISEÑADO -->
  {#if showModal}
    <div class="modal-overlay">
      <div class="modal-card fadeIn">
        <div class="modal-header-premium">
          <div class="header-info">
            <span class="header-icon">🏷️</span>
            <div>
              <h2>{editingId ? 'EDITAR MARCA' : 'NUEVA MARCA'}</h2>
              <p>{editingId ? 'Ajuste los datos de identificación' : 'Registre una nueva marca en el sistema'}</p>
            </div>
          </div>
          <button class="btn-close" on:click={() => showModal = false}>✕</button>
        </div>

        <div class="modal-body-premium">
          <div class="form-group">
            <label>CÓDIGO INTERNO (ABREVIACIÓN)</label>
            <div class="input-container">
              <input type="text" bind:value={form.codigo} class="premium-input" placeholder="Ej: YAM, HON, SUZ..." />
            </div>
          </div>
          <div class="form-group mt-5">
            <label>NOMBRE OFICIAL DE LA MARCA <span class="req">*</span></label>
            <div class="input-container">
              <input type="text" bind:value={form.nombre_marca} class="premium-input" placeholder="Ej: YAMAHA" required />
            </div>
          </div>
        </div>

        <div class="modal-foot-premium">
          <button class="btn-p btn-p-sec" on:click={() => showModal = false}>CANCELAR</button>
          <button class="btn-p btn-p-prim pulse" on:click={guardar}>
            {editingId ? 'GUARDAR CAMBIOS' : 'REGISTRAR MARCA 🚀'}
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .page-container { max-width: 1000px; margin: 0 auto; padding: 0 20px; }
  .mt-6 { margin-top: 24px; }
  .mt-5 { margin-top: 20px; }
  .shadow-premium { box-shadow: 0 10px 40px rgba(249, 115, 22, 0.08); }

  /* CABECERA ORANGE */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .orange-theme { background: linear-gradient(135deg, #f97316, #ea580c); }
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.85); font-weight: 600; margin: 4px 0 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }

  /* TABLA */
  .card-main { background: white; border-radius: 0 0 24px 24px; border: 1.5px solid #e2e8f0; border-top: none; overflow: hidden; }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #fff7ed; padding: 15px 20px; text-align: left; font-size: 0.65rem; font-weight: 950; color: #ea580c; text-transform: uppercase; letter-spacing: 0.1em; border-bottom: 2px solid #ffedd5; }
  .modern-table td { padding: 15px 20px; border-bottom: 1px solid #f8fafc; font-size: 0.95rem; vertical-align: middle; }
  
  .code-badge { background: #fff7ed; color: #ea580c; padding: 4px 10px; border-radius: 8px; font-weight: 950; font-family: monospace; font-size: 0.85rem; border: 1.5px solid #ffedd5; }
  .brand-name { color: #1e293b; letter-spacing: -0.01em; }

  /* BOTONES */
  .btn { padding: 12px 24px; border-radius: 14px; font-weight: 900; cursor: pointer; border: none; transition: 0.25s; font-size: 0.85rem; }
  .btn-white { background: white; color: #ea580c; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
  .btn-white:hover { transform: scale(1.05); }

  .actions-wrapper { display: flex; justify-content: flex-end; gap: 8px; }
  .action-btn { width: 34px; height: 34px; border-radius: 10px; border: none; cursor: pointer; transition: 0.2s; font-size: 0.9rem; color: white !important; display: flex; align-items: center; justify-content: center; font-weight: 950; }
  .action-btn.edit { background: #f97316; box-shadow: 0 4px 6px rgba(249, 115, 22, 0.2); }
  .action-btn.delete { background: #64748b; }
  .action-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }

  /* MODAL PREMIUM REDISEÑADO */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(8px); padding: 20px; }
  .modal-card { background: white; width: 100%; max-width: 450px; border-radius: 28px; box-shadow: 0 25px 50px rgba(0,0,0,0.4); overflow: hidden; }
  
  .modal-header-premium { background: linear-gradient(135deg, #431407, #7c2d12); padding: 25px 30px; display: flex; justify-content: space-between; align-items: flex-start; color: white; border-bottom: 4px solid #f97316; }
  .header-info h2 { font-size: 1.35rem; font-weight: 950; margin: 0; letter-spacing: 0.05em; color: white; }
  .header-info p { margin: 4px 0 0; font-size: 0.75rem; color: #94a3b8; font-weight: 600; }
  .header-icon { font-size: 1.5rem; display: block; margin-bottom: 10px; }
  
  .btn-close { background: rgba(255,255,255,0.1); border: none; color: white; width: 32px; height: 32px; border-radius: 8px; font-weight: 900; cursor: pointer; }
  .btn-close:hover { background: #ef4444; }

  .modal-body-premium { padding: 30px; }
  .form-group label { display: block; font-size: 0.65rem; font-weight: 950; color: #64748b; letter-spacing: 0.05em; margin-bottom: 8px; }
  
  .premium-input { width: 100%; padding: 14px 18px; border-radius: 14px; border: 2.5px solid #f1f5f9; background: #f8fafc; font-size: 0.95rem; font-weight: 800; color: #1e293b; transition: 0.2s; box-sizing: border-box; }
  .premium-input:focus { border-color: #f97316; background: white; outline: none; box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1); }

  .modal-foot-premium { padding: 20px 30px; background: #f8fafc; border-top: 2.5px solid #f1f5f9; display: flex; justify-content: space-between; gap: 15px; }
  .btn-p { flex: 1; padding: 14px; border-radius: 14px; font-weight: 950; font-size: 0.85rem; border: none; cursor: pointer; transition: 0.2s; letter-spacing: 0.05em; }
  .btn-p-prim { background: #f97316; color: white; box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3); }
  .btn-p-sec { background: transparent; color: #64748b; font-weight: 800; }
  .btn-p:hover { transform: translateY(-2px); filter: brightness(1.1); }

  .req { color: #ef4444; }
  .pulse { animation: pulse-shadow 2s infinite; }
  @keyframes pulse-shadow { 0% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0.5); } 70% { box-shadow: 0 0 0 10px rgba(249, 115, 22, 0); } 100% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0); } }

  .loading-td { padding: 60px !important; text-align: center; color: #94a3b8; font-weight: 800; }
  .text-right { text-align: right !important; }

  .fadeIn { animation: fadeIn 0.4s ease-out; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

  @media (max-width: 640px) {
    .page-header { flex-direction: column; text-align: center; gap: 20px; }
    .modal-foot-premium { flex-direction: column-reverse; }
  }
</style>
