<!-- src/routes/vendedores/+page.svelte -->
<script>
	import { onMount } from 'svelte';
	import PocketBase from 'pocketbase';

	const pb = new PocketBase('http://127.0.0.1:8090');

	let vendedores = [];
	let loading = true;
	let showModal = false;
	let editingId = null;

	let form = {
		numero_identificacion: '',
		nombre_vendedor: '',
		codigo_vendedor: '',
		area: ''
	};

	async function loadVendedores() {
		loading = true;
		try {
			vendedores = await pb.collection('vendedores').getFullList({ sort: '-created' });
		} catch (e) {
			console.error(e);
		} finally {
			loading = false;
		}
	}

	onMount(loadVendedores);

	function resetForm() {
		form = { numero_identificacion: '', nombre_vendedor: '', codigo_vendedor: '', area: '' };
		editingId = null;
	}

	async function handleSubmit() {
		try {
			if (editingId) {
				await pb.collection('vendedores').update(editingId, form);
			} else {
				await pb.collection('vendedores').create(form);
			}
			showModal = false;
			resetForm();
			await loadVendedores();
		} catch (e) {
			alert('Error: ' + e.message);
		}
	}

	function editVendedor(v) {
		editingId = v.id;
		form = { ...v };
		showModal = true;
	}

	async function deleteVendedor(id) {
		if (confirm('¿Eliminar este vendedor?')) {
			await pb.collection('vendedores').delete(id);
			await loadVendedores();
		}
	}
</script>

<div class="page-container mt-6">
  <!-- BANNER CABECERA (GREEN THEME) -->
  <div class="header-banner green-theme">
    <div class="page-header">
      <div class="title-sec">
        <div class="icon-box">💰</div>
        <div>
          <h1>Gestión de Vendedores</h1>
          <p>Administre el equipo de ventas y sus códigos de operación comercial</p>
        </div>
      </div>
      <button class="btn btn-white" on:click={() => { resetForm(); showModal = true; }}>+ Nuevo Vendedor</button>
    </div>
  </div>

  <!-- TABLA MODERNA ESTILO TÉCNICOS -->
  <div class="card table-container">
    {#if loading}
      <div class="loader">Cargando equipo de ventas...</div>
    {:else if vendedores.length === 0}
      <div class="loader">No hay vendedores registrados.</div>
    {:else}
      <table class="modern-table">
        <thead>
          <tr>
            <th>Cód. Vendedor</th>
            <th>Nombre Completo</th>
            <th>Identificación</th>
            <th class="text-center">Área / Depto</th>
            <th class="text-right" style="width: 140px; padding-right: 15px;">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {#each vendedores as v}
            <tr>
              <td><span class="code-badge">{v.codigo_vendedor}</span></td>
              <td class="name-col"><strong>{v.nombre_vendedor}</strong></td>
              <td><span class="id-text">{v.numero_identificacion}</span></td>
              <td class="text-center">
                <span class="area-tag">{v.area || 'Ventas'}</span>
              </td>
              <td>
                <div class="actions-wrapper">
                  <button class="edit-btn-custom" on:click={() => editVendedor(v)}>✎</button>
                  <button class="del-btn-custom" on:click={() => deleteVendedor(v.id)}>✕</button>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

{#if showModal}
	<div class="modal-overlay" on:click|self={() => (showModal = false)}>
		<div class="modal-content card">
			<div class="modal-header">
				<h2>{editingId ? 'Editar' : 'Nuevo'} Vendedor</h2>
				<button class="close-btn" on:click={() => (showModal = false)}>&times;</button>
			</div>
			<form on:submit|preventDefault={handleSubmit} class="modal-form">
				<div class="form-group">
					<label>N° Identificación</label>
					<input
						type="number"
						bind:value={form.numero_identificacion}
						required
						class="modern-input"
					/>
				</div>
				<div class="form-group">
					<label>Nombre Completo</label>
					<input type="text" bind:value={form.nombre_vendedor} required class="modern-input" />
				</div>
				<div class="form-group">
					<label>Código Vendedor</label>
					<input type="text" bind:value={form.codigo_vendedor} required class="modern-input" />
				</div>
				<div class="form-group">
					<label>Área / Departamento</label>
					<input type="text" bind:value={form.area} class="modern-input" />
				</div>
				<div class="modal-actions mt-6">
					<button type="button" class="btn btn-secondary" on:click={() => (showModal = false)}
						>Cancelar</button
					>
					<button type="submit" class="btn btn-primary">Guardar Cambios</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<style>
  .page-container { max-width: 1000px; margin: 0 auto; padding: 0 20px; }
  
  /* BANNER THEME GREEN */
  .header-banner { padding: 24px 30px; color: white; border-radius: 20px 20px 0 0; }
  .green-theme { background: #10b981; }
  
  .page-header { display: flex; justify-content: space-between; align-items: center; }
  .title-sec { display: flex; gap: 15px; align-items: center; }
  .title-sec h1 { font-size: 1.6rem; font-weight: 950; color: white; margin: 0; letter-spacing: -0.03em; }
  .title-sec p { color: rgba(255,255,255,0.8); font-weight: 600; margin: 0; font-size: 0.85rem; }
  .icon-box { background: rgba(255,255,255,0.2); width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }

  /* TABLA MODERN (TÉCNICOS STYLE) */
  .table-container { background: white; border-radius: 0 0 20px 20px; border: 1.5px solid #e2e8f0; border-top: none; padding: 0; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
  .modern-table { width: 100%; border-collapse: collapse; }
  .modern-table th { background: #ecfdf5; padding: 14px 20px; text-align: left; font-size: 0.72rem; font-weight: 950; text-transform: uppercase; color: #10b981; border-bottom: 1.5px solid #d1fae5; }
  .modern-table td { padding: 14px 20px; border-bottom: 1px solid #f8fafc; font-size: 0.95rem; vertical-align: middle; }

  /* CELDAS DETALLADAS */
  .code-badge { background: #ecfdf5; color: #10b981; padding: 4px 10px; border-radius: 8px; font-weight: 900; font-family: monospace; font-size: 0.85rem; border: 1.5px solid #d1fae5; }
  .id-text { font-size: 0.85rem; font-weight: 600; color: #64748b; font-family: monospace; }
  .area-tag { font-size: 0.7rem; font-weight: 800; color: #10b981; background: #ecfdf5; padding: 3px 8px; border-radius: 6px; border: 1px solid #d1fae5; }

  /* ACCIONES COMPACTAS */
  .actions-wrapper { display: flex; justify-content: flex-end; gap: 10px; }
  .edit-btn-custom, .del-btn-custom { width: 32px; height: 32px; border-radius: 10px; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; font-size: 0.9rem; font-weight: 950; transition: 0.2s; color: white !important; }
  .edit-btn-custom { background: #10b981 !important; box-shadow: 0 4px 6px rgba(16, 185, 129, 0.2); }
  .del-btn-custom { background: #ef4444 !important; box-shadow: 0 4px 6px rgba(239, 68, 68, 0.2); }
  .edit-btn-custom:hover, .del-btn-custom:hover { transform: translateY(-2px); filter: brightness(1.1); box-shadow: 0 6px 12px rgba(0,0,0,0.15); }

  /* BOTONES GENERALES */
  .btn { padding: 10px 20px; border-radius: 12px; font-weight: 800; cursor: pointer; border: none; transition: 0.2s; font-size: 0.8rem; }
  .btn-white { background: white; color: #10b981; }
  .btn-white:hover { transform: scale(1.05); box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
  .btn-secondary { background: #f1f5f9; color: #64748b; }
  .btn-primary { background: #10b981; color: white; }

  /* MODAL ESTILIZADO */
  .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
  .modal-content { background: white; width: 100%; max-width: 450px; border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.2); border: 1.5px solid #10b981; padding: 0 !important; overflow: hidden; }
  .modal-header { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; background: #f0fdf4; }
  .modal-header h2 { font-size: 1.1rem; font-weight: 950; color: #10b981; margin: 0; }
  .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #94a3b8; }
  .modal-form { padding: 25px; }
  .form-group { display: flex; flex-direction: column; gap: 5px; margin-bottom: 15px; }
  .form-group label { font-size: 0.72rem; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .modern-input { padding: 10px 14px; border-radius: 10px; border: 1.5px solid #e2e8f0; font-size: 0.9rem; font-weight: 600; background: #f8fafc; }
  .modern-input:focus { outline: none; border-color: #10b981; background: white; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1); }
  .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 15px; border-top: 1.5px solid #f1f5f9; }

  .loader { padding: 48px; text-align: center; color: #64748b; font-weight: 700; }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @media (max-width: 640px) {
    .page-header { flex-direction: column; gap: 15px; text-align: center; }
  }
</style>
